import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

function MonthlyProgress({ trend, byCategory }) {
  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={trend}>
          <CartesianGrid vertical={false} stroke="#edf2f8" />

          <XAxis dataKey="month" tick={{ fontSize: 11 }} />

          <YAxis
            domain={[0, 100]}
            unit="%"
            tick={{ fontSize: 11 }}
          />

          <Tooltip formatter={(value) => `${value}%`} />

          <Legend
            verticalAlign="bottom"
            align="center"
            iconSize={9}
            wrapperStyle={{
            fontSize: "12px",
            paddingTop: "12px",
            lineHeight: "22px",
            }} />

          {byCategory.map((category) => (
            <Area
              key={category.name}
              type="monotone"
              dataKey={category.name}
              name={category.name}
              stroke={category.color}
              strokeWidth={2.5}
              fill={category.color}
              fillOpacity={0.05}
              connectNulls={false}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default MonthlyProgress;