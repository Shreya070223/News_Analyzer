// components/CredibilityPanel.jsx
import React from "react";

export default function CredibilityPanel({ sources = [] }) {
  return (
    <div style={styles.card}>
      <h3 style={styles.title}>Source Credibility <span style={styles.badge}>Fake News Dataset Join</span></h3>
      <div style={styles.list}>
        {sources.map((s) => {
          const barColor = s.score > 70 ? "#22c55e" : s.score > 40 ? "#f59e0b" : "#ef4444";
          const badgeStyle = s.flag === "credible"
            ? { background: "#14532d33", color: "#22c55e" }
            : s.flag === "suspicious"
            ? { background: "#78350f33", color: "#f59e0b" }
            : { background: "#7f1d1d33", color: "#ef4444" };
          return (
            <div key={s.source} style={styles.row}>
              <span style={styles.src}>{s.source}</span>
              <div style={styles.barWrap}>
                <div style={{ ...styles.barFill, width: `${s.score}%`, background: barColor }} />
              </div>
              <span style={styles.score}>{s.score}</span>
              <span style={{ ...styles.flag, ...badgeStyle }}>{s.flag}</span>
            </div>
          );
        })}
        {sources.length === 0 && <p style={{ color: "#64748b", fontSize: 13 }}>Loading sources...</p>}
      </div>
    </div>
  );
}

const styles = {
  card:    { background: "#1e2535", borderRadius: 12, padding: "16px 20px", border: "1px solid #334155" },
  title:   { fontSize: 14, fontWeight: 500, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 14 },
  badge:   { background: "#1e3a5f", color: "#60a5fa", fontSize: 11, padding: "2px 8px", borderRadius: 99, marginLeft: 8, textTransform: "none", letterSpacing: 0 },
  list:    { display: "flex", flexDirection: "column", gap: 9 },
  row:     { display: "flex", alignItems: "center", gap: 8 },
  src:     { fontSize: 13, color: "#e2e8f0", width: 110, flexShrink: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  barWrap: { flex: 1, height: 6, background: "#334155", borderRadius: 3, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 3, transition: "width 0.6s ease" },
  score:   { fontSize: 12, color: "#94a3b8", width: 28, textAlign: "right" },
  flag:    { fontSize: 11, padding: "2px 8px", borderRadius: 99, width: 82, textAlign: "center" },
};
