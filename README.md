# 📰 Real-Time News Trend Detection & Credibility Analyzer

A full-stack real-time news analytics platform using **PySpark RDDs**, **FastAPI**, and **React**.

---

## 🗂️ Project Structure

```
news-analyzer/
├── backend/
│   ├── main.py              ← FastAPI server (all API endpoints)
│   ├── spark_processor.py   ← PySpark RDD pipeline (trending, sentiment, credibility)
│   ├── collector.py         ← RSS + NewsAPI article fetcher
│   ├── requirements.txt     ← Python dependencies
│   └── .env.example         ← Environment variable template
├── frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── App.jsx                     ← Main dashboard layout
│   │   ├── index.js
│   │   ├── hooks/useDashboard.js       ← Polling hook (auto-refresh every 15s)
│   │   └── components/
│   │       ├── TrendingChart.jsx       ← Bar chart (Recharts)
│   │       ├── SentimentPanel.jsx      ← Pie chart + per-source scores
│   │       ├── CredibilityPanel.jsx    ← Source credibility bars + flags
│   │       ├── AlertsPanel.jsx         ← Early warning alerts
│   │       └── WordCloud.jsx           ← Semantic word cloud
│   └── package.json
├── data/
│   └── README.md            ← Instructions for Kaggle dataset
└── .vscode/
    ├── launch.json          ← Debug config for FastAPI
    └── extensions.json      ← Recommended VS Code extensions
```

---

## ✅ Prerequisites — Install These First

### 1. Python 3.10 or 3.11
- Download: https://www.python.org/downloads/
- During install on Windows: ✅ check **"Add Python to PATH"**
- Verify: open a terminal and run `python --version`

### 2. Java 11 or 17 (required by PySpark)
- Download: https://adoptium.net/temurin/releases/?version=17
- Verify: `java -version`
- **Windows**: Set `JAVA_HOME` environment variable to your Java install folder
  - Example: `C:\Program Files\Eclipse Adoptium\jdk-17.0.x`
  - Search "Environment Variables" in Start → System Properties → Environment Variables → New

### 3. Node.js 18 or 20
- Download: https://nodejs.org/ (LTS version)
- Verify: `node --version` and `npm --version`

### 4. VS Code
- Download: https://code.visualstudio.com/

---

## 🚀 Step-by-Step Setup

### Step 1 — Open the Project in VS Code

1. Extract the ZIP file to a folder (e.g. `C:\Projects\news-analyzer`)
2. Open VS Code
3. **File → Open Folder** → select the `news-analyzer` folder
4. VS Code may prompt to install recommended extensions — click **Install All**

---

### Step 2 — Set Up the Python Backend

Open the **integrated terminal** in VS Code: `` Ctrl+` `` (backtick)

```bash
# Navigate to the backend folder
cd backend

# Create a Python virtual environment
python -m venv venv

# Activate it:
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# You should see (venv) in your terminal prompt now

# Install all Python dependencies
pip install -r requirements.txt
```

> ⏳ This takes 3–5 minutes (PySpark is ~300MB). Be patient.

---

### Step 3 — Configure Environment Variables

```bash
# Still inside the backend/ folder:
# Windows:
copy .env.example .env
# Mac/Linux:
cp .env.example .env
```

Open `backend/.env` in VS Code and update:

```env
# Optional — works without API keys (uses RSS feeds only)
NEWS_API_KEY=your_key_here    # Free at https://newsapi.org (500 req/day free)
GNEWS_API_KEY=your_key_here   # Free at https://gnews.io

# Leave the rest as-is for local development
```

> 💡 **The app works without API keys** — it will use the 8 built-in RSS feeds.

---

### Step 4 — (Optional) Download the Fake News Dataset

For full credibility scoring with ML, download from Kaggle:

1. Go to: https://www.kaggle.com/datasets/clmentbisaillon/fake-and-real-news-dataset
2. Download and extract
3. Place `fake_or_real_news.csv` in the `data/` folder

> Without it, the app uses a built-in credibility map for major sources (Reuters, BBC, etc.)

---

### Step 5 — Start the Backend Server

In the VS Code terminal (make sure `(venv)` is active):

```bash
# Make sure you're in the backend/ folder
cd backend

# Start FastAPI with auto-reload
python main.py
```

You should see:
```
[Spark] SparkContext initialized ✓
[Collector] Fetched 87 unique articles
[Server] Started. Polling every 30s.
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**Test it:** Open http://localhost:8000 in your browser → should show `{"status":"ok"}`

**API Explorer:** Open http://localhost:8000/docs → interactive Swagger UI for all endpoints

---

### Step 6 — Start the React Frontend

Open a **second terminal** in VS Code (`+` icon in terminal panel):

```bash
# Navigate to frontend
cd frontend

# Install Node dependencies
npm install

# Start the React development server
npm start
```

A browser tab will open automatically at **http://localhost:3000** 🎉

---

## 📊 Dashboard Features

| Panel | Data Source | Spark Operation |
|---|---|---|
| Trending Topics bar chart | RSS + NewsAPI | `flatMap` → `reduceByKey` |
| Sentiment pie chart | VADER scores per article | `map` + ML model |
| Per-source sentiment | Grouped by domain | `reduceByKey` average |
| Word Cloud | Top 30 tokens | `flatMap` → `filter` |
| Credibility scores | Fake news dataset join | `map` + broadcast join |
| Early Warning Alerts | Spike detection | `filter` on delta |

Dashboard **auto-refreshes every 15 seconds**. Click **⟳ Refresh** to trigger manually.

---

## 🌐 API Endpoints

| Method | URL | Description |
|---|---|---|
| GET | `/` | Health check |
| GET | `/dashboard` | All data in one call (used by frontend) |
| GET | `/trending-topics?limit=20` | Top trending topics + counts |
| GET | `/sentiment` | Distribution + per-source averages |
| GET | `/source-credibility` | Source scores + flags |
| GET | `/alerts` | Active early-warning alerts |
| POST | `/refresh` | Trigger manual data refresh |
| GET | `/docs` | Swagger interactive API explorer |

---

## 🔧 Troubleshooting

### "Java not found" / PySpark won't start
- Install Java 11 or 17: https://adoptium.net
- On Windows: set `JAVA_HOME` environment variable
- Then restart VS Code and re-run

### "Module not found" errors
- Make sure your virtual environment is activated: `(venv)` shows in the terminal
- Re-run: `pip install -r requirements.txt`

### Frontend shows "Backend unreachable"
- Make sure the backend is running on port 8000
- Check for errors in the backend terminal
- CORS is already configured for `localhost:3000`

### RSS feeds failing / no articles
- Some RSS feeds may be temporarily down — the app will use whichever are available
- Add a `NEWS_API_KEY` in `.env` for a more reliable data source

### PySpark falls back to Python mode
- This is fine for development — you'll see the message:
  `[Spark] Not available. Falling back to pure Python.`
- All features work identically; Spark just speeds up large batches

---

## ☁️ Cloud Deployment (Optional)

| Component | Service |
|---|---|
| PySpark | AWS EMR / GCP Dataproc |
| Backend API | Docker + AWS ECS / GCP Cloud Run |
| Frontend | Netlify / Vercel / AWS S3 + CloudFront |
| Streaming | Apache Kafka / AWS Kinesis |

See `docs/cloud-deployment.md` for detailed steps.
