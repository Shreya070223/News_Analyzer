// components/WordCloud.jsx
// Simple CSS word cloud (no external library needed)
import React, { useMemo } from "react";

const COLORS = ["#3B8BD4","#1D9E75","#BA7517","#533AB7","#993556","#E24B4A","#0F6E56","#185FA5"];

export default function WordCloud({ topics = [] }) {
  const words = useMemo(() => {
    if (!topics.length) return [];
    const max = topics[0].count || 1;
    return topics.slice(0, 30).map((t, i) => ({
      text: t.topic,
      size: Math.round(12 + (t.count / max) * 18),
      color: COLORS[i % COLORS.length],
    }));
  }, [topics]);

  return (
    <div style={styles.card}>
      <h3 style={styles.title}>Semantic Word Cloud <span style={styles.badge}>flatMap tokens</span></h3>
      <div style={styles.cloud}>
        {words.map((w, i) => (
          <span key={i} style={{ ...styles.word, fontSize: w.size, color: w.color, background: w.color + "22" }}>
            {w.text}
          </span>
        ))}
        {words.length === 0 && <span style={{ color: "#64748b", fontSize: 13 }}>Loading words...</span>}
      </div>
    </div>
  );
}

const styles = {
  card:  { background: "#1e2535", borderRadius: 12, padding: "16px 20px", border: "1px solid #334155" },
  title: { fontSize: 14, fontWeight: 500, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 14 },
  badge: { background: "#1e3a5f", color: "#60a5fa", fontSize: 11, padding: "2px 8px", borderRadius: 99, marginLeft: 8, textTransform: "none", letterSpacing: 0 },
  cloud: { display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" },
  word:  { padding: "3px 10px", borderRadius: 4, cursor: "default", fontWeight: 500 },
};
