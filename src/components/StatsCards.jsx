import React from "react";

export default function StatsCards({
  total,
  completed,
  on,
  off,
  year,
}) {
  const stats = [
    ["Total resolutions", total, "🎯"],
    ["Completed", completed, "🏆"],
    ["On track", on, "🌱"],
    ["Off track", off, "🔄"],
  ];

  return (
    <div className="stats">
      {stats.map(([label, value, icon]) => (
        <div className="card stat" key={label}>
          <div>
            <span>{label}</span>
            <span className="stat-emoji">{icon}</span>
          </div>

          <strong>{value}</strong>
          <small>Your {year} goals</small>
        </div>
      ))}
    </div>
  );
}