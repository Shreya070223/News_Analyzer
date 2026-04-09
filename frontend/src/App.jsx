// App.jsx — Main dashboard layout
import React from "react";
import { useDashboard } from "./hooks/useDashboard";
import TrendingChart    from "./components/TrendingChart";
import SentimentPanel   from "./components/SentimentPanel";
import CredibilityPanel from "./components/CredibilityPanel";
import AlertsPanel      from "./components/AlertsPanel";
import WordCloud        from "./components/WordCloud";

export default function App() {
  const { data, loading, error, lastFetch, manualRefresh } = useDashboard();

  return (
    <div style={styles.root}>
      {/* ── Header ── */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={styles.liveDot} />
          <span style={styles.title}>News Trend Analyzer</span>
        </div>
        <div style={styles.headerRight}>
          {lastFetch && (
            <span style={styles.ts}>Updated {lastFetch.toLocaleTimeString()}</span>
          )}
          <button style={styles.refreshBtn} onClick={manualRefresh}>⟳ Refresh</button>
        </div>
      </div>

      {/* ── Error ── */}
      {error && (
        <div style={styles.errorBar}>
          Backend unreachable: {error}. Make sure the FastAPI server is running on port 8000.
        </div>
      )}

      {/* ── Metric Cards ── */}
      <div style={styles.metrics}>
        {[
          { label: "Articles Processed", value: data?.articles_processed?.toLocaleString() ?? "—", sub: "Since startup" },
          { label: "Trending Topics",    value: data?.trending?.length ?? "—",                      sub: "Current batch" },
          { label: "Sources Monitored",  value: data?.credibility?.length ?? "—",                   sub: "Unique sources" },
          { label: "Avg Sentiment",
            value: data ? (data.sentiment?.overall_avg >= 0 ? "+" : "") + (data.sentiment?.overall_avg?.toFixed(2) ?? "0") : "—",
            sub: data?.sentiment?.overall_avg > 0.05 ? "Positive" : data?.sentiment?.overall_avg < -0.05 ? "Negative" : "Neutral",
            color: data?.sentiment?.overall_avg > 0.05 ? "#3B8BD4" : data?.sentiment?.overall_avg < -0.05 ? "#ef4444" : "#94a3b8",
          },
        ].map((m) => (
          <div key={m.label} style={styles.metric}>
            <div style={styles.mLabel}>{m.label}</div>
            <div style={{ ...styles.mVal, color: m.color || "#e2e8f0" }}>{loading ? "…" : m.value}</div>
            <div style={styles.mSub}>{m.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Row 1: Trending + Sentiment ── */}
      <div style={styles.row2}>
        <TrendingChart  topics={data?.trending || []} />
        <SentimentPanel sentiment={data?.sentiment} />
      </div>

      {/* ── Row 2: Word Cloud ── */}
      <WordCloud topics={data?.trending || []} />

      {/* ── Row 3: Credibility + Alerts ── */}
      <div style={{ ...styles.row2, marginTop: 16 }}>
        <CredibilityPanel sources={data?.credibility || []} />
        <AlertsPanel      alerts={data?.alerts || []} />
      </div>

      {/* ── Footer ── */}
      <div style={styles.footer}>
        
      </div>
    </div>
  );
}

const styles = {
  root:        { maxWidth: 1200, margin: "0 auto", padding: "20px 24px", minHeight: "100vh" },
  header:      { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  headerLeft:  { display: "flex", alignItems: "center", gap: 12 },
  liveDot:     { width: 8, height: 8, borderRadius: "50%", background: "#22c55e", display: "inline-block", animation: "pulse 1.5s infinite" },
  title:       { fontSize: 20, fontWeight: 600, color: "#e2e8f0" },
  subtitle:    { fontSize: 12, color: "#64748b" },
  headerRight: { display: "flex", alignItems: "center", gap: 12 },
  ts:          { fontSize: 12, color: "#64748b" },
  refreshBtn:  { fontSize: 13, padding: "5px 14px", borderRadius: 8, cursor: "pointer", background: "transparent", border: "1px solid #334155", color: "#94a3b8" },
  errorBar:    { background: "#7f1d1d33", border: "1px solid #991b1b", color: "#f87171", borderRadius: 8, padding: "10px 16px", marginBottom: 16, fontSize: 13 },
  metrics:     { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 16 },
  metric:      { background: "#1e2535", borderRadius: 10, padding: "14px 16px", border: "1px solid #334155" },
  mLabel:      { fontSize: 12, color: "#64748b", marginBottom: 4 },
  mVal:        { fontSize: 24, fontWeight: 500, marginBottom: 2 },
  mSub:        { fontSize: 11, color: "#475569" },
  row2:        { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 },
  footer:      { textAlign: "center", color: "#334155", fontSize: 12, padding: "24px 0 8px" },
};
