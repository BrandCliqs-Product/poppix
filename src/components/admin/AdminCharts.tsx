"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface DailyMetric {
  day: string;
  posts: number;
  users: number;
}

export function AdminCharts({ data }: { data: DailyMetric[] }) {
  return (
    <div className="pp-card" style={{ display: "grid", gap: "0.75rem" }}>
      <h2 style={{ fontSize: "1.05rem" }}>Community Activity (Last 7 Days)</h2>
      <div style={{ width: "100%", height: 260 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
            <XAxis dataKey="day" stroke="#a9a9a3" fontSize={12} />
            <YAxis stroke="#a9a9a3" fontSize={12} allowDecimals={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#222220",
                border: "1px solid rgba(255,255,255,0.16)",
                borderRadius: 10,
                color: "#f3f2ee",
              }}
            />
            <Area
              type="monotone"
              dataKey="posts"
              name="Posts"
              stroke="#97c459"
              fill="rgba(151,196,89,0.25)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="users"
              name="New Members"
              stroke="#a8e05f"
              fill="rgba(168,224,95,0.12)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
