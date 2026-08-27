"use client";

import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from "recharts";

const PALETTE = ["#F5A524", "#5B9DF9", "#34D399", "#F87171", "#A78BFA", "#8B98A5"];

export default function SourceBreakdown({ counts }: { counts: Record<string, number> }) {
  const data = Object.entries(counts)
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  if (data.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted">
        No source column detected in the sheet.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="source"
          width={110}
          tick={{ fill: "#8B98A5", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            background: "#161D26",
            border: "1px solid #232B35",
            borderRadius: 8,
            fontSize: 12,
            color: "#E6EDF3",
          }}
          cursor={{ fill: "#ffffff08" }}
        />
        <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={16}>
          {data.map((_, i) => (
            <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
