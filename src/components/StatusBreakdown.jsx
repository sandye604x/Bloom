import React from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

export default function StatusBreakdown({ total, completed, on, off }) {
  const data = [
    { name: "Completed", value: completed, color: "#60a899" },
    { name: "On Track", value: on, color: "#5784d4" },
    { name: "Off Track", value: off, color: "#d98e9e" },
  ].filter((item) => item.value > 0);

  return (
    <section className="card">
      <h2>Status breakdown</h2>

      {total ? (
        <div className="chart">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={65}
                outerRadius={95}
              >
                {data.map((item) => (
                  <Cell key={item.name} fill={item.color} />
                ))}
              </Pie>

              <Tooltip />
              <Legend verticalAlign="bottom" align="center" iconSize={9} wrapperStyle={{
                fontSize: "12px",
                paddingTop: "12px",
                lineHeight: "22px",
              }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="muted">No data yet.</p>
      )}
    </section>
  );
}