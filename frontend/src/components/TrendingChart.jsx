// components/TrendingChart.jsx
import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell
} from "recharts";

const COLORS = ["#3B8BD4","#1D9E75","#BA7517","#A32D2D","#533AB7","#0F6E56","#993556","#E24B4A"];

export default function TrendingChart({ topics = [] }) {
  const top10 = topics.slice(0, 10);

  return (
    <div style={styles.card}>
      <h3 style={styles.title}>Trending Topics <span style={styles.badge}>RDD reduceByKey</span></h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={top10} layout="vertical" margin={{ left: 10, right: 30 }}>
          <XAxis type="number" tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <YAxis
            type="category" dataKey="topic" width={90}
            tick={{ fill: "#e2e8f0", fontSize: 12 }} />
          <Tooltip
            contentStyle={{ background: "#1e2535", border: "1px solid #334155", borderRadius: 8 }}
            labelStyle={{ color: "#e2e8f0" }}
            formatter={(v) => [v.toLocaleString(), "mentions"]}
          />
          <Bar dataKey="count" radius={[0, 4, 4, 0]}>
            {top10.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const styles = {
  card:  { background: "#1e2535", borderRadius: 12, padding: "16px 20px", border: "1px solid #334155" },
  title: { fontSize: 14, fontWeight: 500, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 14 },
  badge: { background: "#1e3a5f", color: "#60a5fa", fontSize: 11, padding: "2px 8px", borderRadius: 99, marginLeft: 8, textTransform: "none", letterSpacing: 0 },
};
