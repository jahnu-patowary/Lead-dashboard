"use client";

import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";

export default function TimelineChart({ data }: { data: { label: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ left: -20, right: 8, top: 8, bottom: 0 }}>
        <defs>
          <linearGradient id="fillSignal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5A524" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#F5A524" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          dataKey="label"
          tick={{ fill: "#8B98A5", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          interval={2}
        />
        <YAxis tick={{ fill: "#8B98A5", fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{
            background: "#161D26",
            border: "1px solid #232B35",
            borderRadius: 8,
            fontSize: 12,
            color: "#E6EDF3",
          }}
        />
        <Area
          type="monotone"
          dataKey="count"
          stroke="#F5A524"
          strokeWidth={2}
          fill="url(#fillSignal)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
