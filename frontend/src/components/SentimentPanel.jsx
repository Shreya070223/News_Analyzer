// components/SentimentPanel.jsx
import React from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer
} from "recharts";

const COLORS = { positive: "#22c55e", neutral: "#64748b", negative: "#ef4444" };

export default function SentimentPanel({ sentiment }) {
  if (!sentiment) return null;

  const { distribution = {}, overall_avg = 0, per_source = [] } = sentiment;

  const pieData = [
    { name: "Positive", value: distribution.positive || 0 },
    { name: "Neutral",  value: distribution.neutral  || 0 },
    { name: "Negative", value: distribution.negative || 0 },
  ];

  const avgColor = overall_avg > 0.05 ? "#22c55e" : overall_avg < -0.05 ? "#ef4444" : "#64748b";

  return (
    <div style={styles.card}>
      <h3 style={styles.title}>Sentiment Analysis <span style={styles.badge}>VADER</span></h3>

      <div style={styles.avgRow}>
        <span style={styles.avgLabel}>Overall Score</span>
        <span style={{ ...styles.avgVal, color: avgColor }}>
          {overall_avg > 0 ? "+" : ""}{overall_avg.toFixed(2)}
        </span>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <PieChart>
          <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
            {pieData.map((entry) => (
              <Cell key={entry.name} fill={COLORS[entry.name.toLowerCase()]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: "#1e2535", border: "1px solid #334155", borderRadius: 8 }}
            formatter={(v) => [`${v}%`]}
          />
          <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
        </PieChart>
      </ResponsiveContainer>

      <div style={styles.sourcesTitle}>Per-Source Averages</div>
      <div style={styles.sourceList}>
        {per_source.slice(0, 6).map((s) => {
          const col = s.avg_sentiment > 0.05 ? "#22c55e" : s.avg_sentiment < -0.05 ? "#ef4444" : "#64748b";
          return (
            <div key={s.source} style={styles.sourceRow}>
              <span style={styles.srcName}>{s.source}</span>
              <span style={{ color: col, fontSize: 13, fontWeight: 500 }}>
                {s.avg_sentiment > 0 ? "+" : ""}{s.avg_sentiment.toFixed(2)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  card:        { background: "#1e2535", borderRadius: 12, padding: "16px 20px", border: "1px solid #334155" },
  title:       { fontSize: 14, fontWeight: 500, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 12 },
  badge:       { background: "#1e3a5f", color: "#60a5fa", fontSize: 11, padding: "2px 8px", borderRadius: 99, marginLeft: 8, textTransform: "none", letterSpacing: 0 },
  avgRow:      { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  avgLabel:    { fontSize: 13, color: "#94a3b8" },
  avgVal:      { fontSize: 22, fontWeight: 500 },
  sourcesTitle:{ fontSize: 12, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em", margin: "12px 0 8px" },
  sourceList:  { display: "flex", flexDirection: "column", gap: 6 },
  sourceRow:   { display: "flex", justifyContent: "space-between", borderBottom: "1px solid #334155", paddingBottom: 6 },
  srcName:     { fontSize: 13, color: "#e2e8f0" },
};
