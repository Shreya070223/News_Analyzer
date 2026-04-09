// components/AlertsPanel.jsx
import React from "react";

const ICONS = { spike: "⚡", fake_source: "🚨", suspicious_source: "⚠️", cluster: "🔵" };
const COLORS = {
  spike:            { bg: "#78350f22", border: "#92400e", text: "#fbbf24" },
  fake_source:      { bg: "#7f1d1d22", border: "#991b1b", text: "#f87171" },
  suspicious_source:{ bg: "#78350f22", border: "#92400e", text: "#fbbf24" },
  cluster:          { bg: "#1e3a5f22", border: "#1e40af", text: "#60a5fa" },
};

export default function AlertsPanel({ alerts = [] }) {
  return (
    <div style={styles.card}>
      <h3 style={styles.title}>
        Early Warning Alerts
        {alerts.length > 0 && <span style={styles.countBadge}>{alerts.length}</span>}
      </h3>
      {alerts.length === 0
        ? <p style={{ color: "#64748b", fontSize: 13 }}>No active alerts.</p>
        : alerts.map((a, i) => {
            const c = COLORS[a.type] || COLORS.cluster;
            return (
              <div key={i} style={{ ...styles.alert, background: c.bg, borderLeft: `3px solid ${c.border}` }}>
                <span style={{ fontSize: 14 }}>{ICONS[a.type] || "ℹ️"}</span>
                <span style={{ fontSize: 13, color: c.text, flex: 1 }}>{a.message}</span>
              </div>
            );
          })
      }
    </div>
  );
}

const styles = {
  card:       { background: "#1e2535", borderRadius: 12, padding: "16px 20px", border: "1px solid #334155" },
  title:      { fontSize: 14, fontWeight: 500, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 },
  countBadge: { background: "#7f1d1d", color: "#f87171", fontSize: 11, padding: "2px 7px", borderRadius: 99 },
  alert:      { display: "flex", alignItems: "flex-start", gap: 10, padding: "8px 10px", borderRadius: 6, marginBottom: 8 },
};
