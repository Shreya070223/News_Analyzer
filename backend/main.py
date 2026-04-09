"""
main.py — FIXED version (SparkContext handled correctly)
"""

import os, sys, time, threading
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

# ── Set Spark / Python env vars BEFORE pyspark ────────────────────────────────
_py = sys.executable.replace("\\", "/")
os.environ.setdefault("PYSPARK_PYTHON",        _py)
os.environ.setdefault("PYSPARK_DRIVER_PYTHON", _py)
os.environ.setdefault("SPARK_LOCAL_IP",        "127.0.0.1")

# ✅ NEW: Create SparkContext ONLY HERE (driver)
from pyspark import SparkContext, SparkConf

_conf = (SparkConf()
         .setMaster("local[2]")
         .setAppName("NewsTrendAnalyzer")
         .set("spark.driver.memory", "1g")
         .set("spark.executor.memory", "1g")
         .set("spark.ui.enabled", "false"))

sc = SparkContext.getOrCreate(_conf)
sc.setLogLevel("ERROR")

print(f"[Spark] Context created in main ✓ (version={sc.version})")

# ── In-memory state ───────────────────────────────────────────────────────────
state = {
    "trending":           [],
    "sentiment": {
        "distribution": {"positive": 0, "neutral": 0, "negative": 0},
        "per_source":   [],
        "overall_avg":  0,
    },
    "credibility":        [],
    "alerts":             [],
    "articles_processed": 0,
    "last_updated":       0,
}

REFRESH_INTERVAL = int(os.getenv("BATCH_INTERVAL_SECONDS", 30))
_lock = threading.Lock()
_spark_ready = False


# ── Alert generator (unchanged) ───────────────────────────────────────────────
def generate_alerts(trending, credibility, prev_trending):
    alerts   = []
    prev_map = {t["topic"]: t["count"] for t in prev_trending}

    for t in trending[:20]:
        prev = prev_map.get(t["topic"], 0)
        if prev > 0 and t["count"] > prev * 2.5:
            alerts.append({
                "type": "spike",
                "severity": "warning",
                "message": f'"{t["topic"]}" spiked {round(t["count"]/prev,1)}× vs last batch',
            })

    for s in credibility:
        if s["flag"] == "flagged":
            alerts.append({
                "type": "fake_source",
                "severity": "danger",
                "message": f'{s["source"]} flagged as unreliable (score: {s["score"]})',
            })
        elif s["flag"] == "suspicious":
            alerts.append({
                "type": "suspicious_source",
                "severity": "warning",
                "message": f'{s["source"]} has low credibility score ({s["score"]})',
            })

    return alerts[:10]


# ── Core refresh (FIXED) ──────────────────────────────────────────────────────
def refresh_data():
    global _spark_ready

    from collector import fetch_all_articles
    from spark_processor import run_pipeline

    print("[Refresh] Fetching articles ...")
    articles = fetch_all_articles()

    if not articles:
        print("[Refresh] No articles — skipping.")
        return

    # ✅ FIX: pass SparkContext
    result = run_pipeline(sc, articles)

    _spark_ready = True

    with _lock:
        prev                        = state["trending"]
        state["trending"]           = result["trending"]
        state["sentiment"]          = result["sentiment"]
        state["credibility"]        = result["credibility"]
        state["alerts"]             = generate_alerts(
                                        result["trending"],
                                        result["credibility"],
                                        prev)
        state["articles_processed"] += len(articles)
        state["last_updated"]       = int(time.time())

    print(f"[Refresh] Done — {len(articles)} articles")


# ── Background loop (unchanged) ───────────────────────────────────────────────
def _bg_loop():
    time.sleep(1)
    while True:
        try:
            refresh_data()
        except Exception as exc:
            print(f"[BG] Error: {exc}")
        time.sleep(REFRESH_INTERVAL)


# ── Lifespan ──────────────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    threading.Thread(target=_bg_loop, daemon=True).start()
    print(f"[Server] Background refresh started ({REFRESH_INTERVAL}s).")
    yield


app = FastAPI(title="News Trend Analyzer API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Endpoints (unchanged) ─────────────────────────────────────────────────────
@app.get("/")
def root():
    return {
        "status": "ok",
        "spark_ready": _spark_ready
    }


@app.get("/dashboard")
def dashboard():
    with _lock:
        return state


@app.post("/refresh")
def manual_refresh():
    threading.Thread(target=refresh_data, daemon=True).start()
    return {"status": "triggered"}


# ── Entry point ───────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)