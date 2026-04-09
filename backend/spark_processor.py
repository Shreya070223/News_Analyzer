"""
spark_processor.py
Clean PySpark RDD pipeline (FIXED)

✔ No SparkContext at module level
✔ No broadcast at module level
✔ No non-serializable globals
✔ Safe for workers
"""

import re, string, os
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

# ── Constants (SAFE to keep global) ───────────────────────────────────────────
STOPWORDS = {
    "the","a","an","and","or","but","in","on","at","to","for","of","with",
    "is","are","was","were","be","been","being","have","has","had","do",
    "does","did","will","would","could","should","may","might","that",
    "this","these","those","it","its","he","she","they","we","you","i",
    "said","says","new","also","from","by","about","as","after","before",
    "more","some","all","not","no","can","just","up","out","into","than",
    "their","them","his","her","our","your","over","so","if","how",
}

MIN_WORD_LEN = 4

# ── Credibility map (SAFE global) ─────────────────────────────────────────────
def _build_credibility_map():
    return {
        "Reuters": 96, "AP News": 94, "BBC": 92, "NPR": 90,
        "TheGuardian": 88, "NYTimes": 85, "CNN": 80, "TechCrunch": 78,
        "SkyNews": 82, "Associated Press": 94, "Bloomberg": 88,
        "InfoWars": 8, "NaturalNews": 12, "YourNewsWire": 15,
    }

CREDIBILITY_MAP = _build_credibility_map()

# ── Helpers (pure functions) ──────────────────────────────────────────────────
def _clean(w: str) -> str:
    return w.strip(string.punctuation + '"\'').lower()

# ── RDD FUNCTIONS (NOW SAFE) ──────────────────────────────────────────────────

def compute_trending(sc, articles, stop_bc, top_n=20):
    rdd = sc.parallelize(articles, 2)

    top = (
        rdd
        .flatMap(lambda a: re.split(
            r'\s+', a.get("title","") + " " + a.get("text","")
        ))
        .map(_clean)
        .filter(lambda w: (
            w and len(w) >= MIN_WORD_LEN and w.isalpha()
            and w not in stop_bc.value
        ))
        .map(lambda w: (w, 1))
        .reduceByKey(lambda a, b: a + b)
        .sortBy(lambda kv: -kv[1])
        .take(top_n)
    )

    return [{"topic": w, "count": c} for w, c in top]


def compute_sentiment(sc, articles):
    # ✅ create inside function (worker-safe)
    analyzer = SentimentIntensityAnalyzer()

    rdd = sc.parallelize(articles, 2)

    scored = (
        rdd.map(lambda a: (
            a.get("source", "Unknown"),
            analyzer.polarity_scores(
                a.get("title","") + " " + a.get("text","")
            )["compound"]
        ))
        .cache()
    )

    per_source = (
        scored
        .mapValues(lambda s: (s, 1))
        .reduceByKey(lambda a, b: (a[0]+b[0], a[1]+b[1]))
        .mapValues(lambda sv: round(sv[0]/sv[1], 3))
        .map(lambda kv: {"source": kv[0], "avg_sentiment": kv[1]})
        .collect()
    )

    all_scores = scored.values().collect()
    scored.unpersist()

    total = max(len(all_scores), 1)
    pos   = sum(1 for s in all_scores if s >  0.05)
    neg   = sum(1 for s in all_scores if s < -0.05)
    neu   = total - pos - neg

    return {
        "per_source": per_source,
        "distribution": {
            "positive": round(pos / total * 100),
            "neutral":  round(neu / total * 100),
            "negative": round(neg / total * 100),
        },
        "overall_avg": round(sum(all_scores) / total, 3) if all_scores else 0,
    }


def compute_credibility(sc, articles, cred_bc):
    return (
        sc.parallelize(articles, 2)
        .map(lambda a: a.get("source", "Unknown"))
        .distinct()
        .map(lambda src: {
            "source": src,
            "score":  cred_bc.value.get(src, 55),
            "flag": (
                "credible"   if cred_bc.value.get(src, 55) > 70 else
                "suspicious" if cred_bc.value.get(src, 55) > 35 else
                "flagged"
            ),
        })
        .sortBy(lambda x: -x["score"])
        .collect()
    )


# ── MAIN PIPELINE ─────────────────────────────────────────────────────────────

def run_pipeline(sc, articles):
    if not articles:
        return {"trending": [], "sentiment": {}, "credibility": []}

    print(f"[Pipeline] Running Spark on {len(articles)} articles...")

    # ✅ Broadcast inside driver ONLY
    stop_bc = sc.broadcast(STOPWORDS)
    cred_bc = sc.broadcast(CREDIBILITY_MAP)

    result = {
        "trending": compute_trending(sc, articles, stop_bc),
        "sentiment": compute_sentiment(sc, articles),
        "credibility": compute_credibility(sc, articles, cred_bc),
    }

    print(f"[Pipeline] ✓ Done")

    return result