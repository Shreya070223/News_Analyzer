"""
collector.py
Fetches news articles from RSS feeds and NewsAPI.
Returns a list of article dicts for Spark processing.
"""
import os, feedparser, requests
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

RSS_FEEDS = [
    {"url": "http://feeds.bbci.co.uk/news/rss.xml",           "source": "BBC"},
    {"url": "https://feeds.reuters.com/reuters/topNews",       "source": "Reuters"},
    {"url": "https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml", "source": "NYTimes"},
    {"url": "https://feeds.npr.org/1001/rss.xml",              "source": "NPR"},
    {"url": "https://techcrunch.com/feed/",                    "source": "TechCrunch"},
    {"url": "https://feeds.skynews.com/feeds/rss/world.xml",   "source": "SkyNews"},
    {"url": "https://www.theguardian.com/world/rss",           "source": "TheGuardian"},
    {"url": "https://rss.cnn.com/rss/edition.rss",             "source": "CNN"},
]

NEWS_API_KEY = os.getenv("NEWS_API_KEY", "")
GNEWS_API_KEY = os.getenv("GNEWS_API_KEY", "")


def fetch_rss_articles() -> list[dict]:
    """Fetch articles from all configured RSS feeds."""
    articles = []
    for feed_cfg in RSS_FEEDS:
        try:
            feed = feedparser.parse(feed_cfg["url"])
            for entry in feed.entries[:10]:  # latest 10 per feed
                text = entry.get("summary", "") or entry.get("title", "")
                articles.append({
                    "title":     entry.get("title", ""),
                    "text":      text,
                    "source":    feed_cfg["source"],
                    "url":       entry.get("link", ""),
                    "published": entry.get("published", str(datetime.utcnow())),
                })
        except Exception as e:
            print(f"[RSS] Failed {feed_cfg['source']}: {e}")
    return articles


def fetch_newsapi_articles(query: str = "top headlines", page_size: int = 30) -> list[dict]:
    """Fetch from NewsAPI.org (requires API key)."""
    if not NEWS_API_KEY:
        return []
    try:
        resp = requests.get(
            "https://newsapi.org/v2/top-headlines",
            params={"apiKey": NEWS_API_KEY, "language": "en", "pageSize": page_size},
            timeout=10,
        )
        data = resp.json()
        articles = []
        for a in data.get("articles", []):
            text = (a.get("description") or "") + " " + (a.get("content") or "")
            articles.append({
                "title":     a.get("title", ""),
                "text":      text.strip(),
                "source":    a.get("source", {}).get("name", "Unknown"),
                "url":       a.get("url", ""),
                "published": a.get("publishedAt", str(datetime.utcnow())),
            })
        return articles
    except Exception as e:
        print(f"[NewsAPI] Error: {e}")
        return []


def fetch_all_articles() -> list[dict]:
    """Aggregate articles from all sources."""
    rss = fetch_rss_articles()
    api = fetch_newsapi_articles()
    combined = rss + api
    # Deduplicate by title
    seen = set()
    unique = []
    for a in combined:
        key = a["title"].strip().lower()
        if key and key not in seen:
            seen.add(key)
            unique.append(a)
    print(f"[Collector] Fetched {len(unique)} unique articles")
    return unique


if __name__ == "__main__":
    articles = fetch_all_articles()
    for a in articles[:3]:
        print(f"  [{a['source']}] {a['title'][:80]}")
