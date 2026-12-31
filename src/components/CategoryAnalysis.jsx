import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";

export default function CategoryAnalysis({ byCategory }) {
  return (
    <section className="card">
      <h2>Category analysis</h2>

      {byCategory.length ? (
        <div className="chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={byCategory}
              layout="vertical"
              margin={{ left: 25, right: 20 }}
            >
              <XAxis type="number" domain={[0, 100]} unit="%" />

              <YAxis
                type="category"
                dataKey="name"
                width={105}
                tick={{ fontSize: 11 }}
              />

              <Tooltip />

              <Bar dataKey="progress">
                {byCategory.map((c) => (
                  <Cell key={c.name} fill={c.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="muted">No data yet.</p>
      )}
    </section>
  );
}