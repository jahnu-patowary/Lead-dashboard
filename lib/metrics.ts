import { Lead } from "./sheets";

export const STATUS_STAGES = ["New", "Contacted", "Qualified", "Converted", "Lost"] as const;
export type Status = (typeof STATUS_STAGES)[number];

export const STATUS_COLORS: Record<string, string> = {
  New: "#8B98A5",
  Contacted: "#F5A524",
  Qualified: "#5B9DF9",
  Converted: "#34D399",
  Lost: "#F87171",
};

/** Finds the actual header name in a lead's fields matching one of the candidate names (case-insensitive). */
export function findColumn(fields: Record<string, string>, candidates: string[]): string | null {
  const keys = Object.keys(fields);
  for (const candidate of candidates) {
    const match = keys.find((k) => k.trim().toLowerCase() === candidate.toLowerCase());
    if (match) return match;
  }
  return null;
}

export function detectColumns(leads: Lead[]) {
  const sample = leads[0]?.fields ?? {};
  return {
    status: findColumn(sample, ["status", "stage", "lead status"]),
    source: findColumn(sample, ["source", "lead source", "channel"]),
    date: findColumn(sample, ["date", "created", "created at", "date added", "timestamp"]),
    name: findColumn(sample, ["name", "lead name", "full name"]),
    assignedTo: findColumn(sample, ["assigned to", "owner", "agent", "rep"]),
  };
}

export function computeStatusCounts(leads: Lead[], statusCol: string | null) {
  const counts: Record<string, number> = {};
  STATUS_STAGES.forEach((s) => (counts[s] = 0));
  if (!statusCol) return counts;

  leads.forEach((lead) => {
    const raw = (lead.fields[statusCol] || "").trim();
    const match = STATUS_STAGES.find((s) => s.toLowerCase() === raw.toLowerCase());
    if (match) {
      counts[match] += 1;
    } else if (raw) {
      counts[raw] = (counts[raw] || 0) + 1;
    } else {
      counts["New"] += 1;
    }
  });
  return counts;
}

export function computeSourceCounts(leads: Lead[], sourceCol: string | null) {
  const counts: Record<string, number> = {};
  if (!sourceCol) return counts;
  leads.forEach((lead) => {
    const raw = (lead.fields[sourceCol] || "Unknown").trim() || "Unknown";
    counts[raw] = (counts[raw] || 0) + 1;
  });
  return counts;
}

export function computeConversionRate(statusCounts: Record<string, number>, total: number) {
  if (total === 0) return 0;
  const converted = statusCounts["Converted"] || 0;
  return Math.round((converted / total) * 1000) / 10;
}

/** Groups leads by day for a simple volume-over-time line. Returns last N days (default 14). */
export function computeTimeline(leads: Lead[], dateCol: string | null, days = 14) {
  const buckets: { label: string; count: number }[] = [];
  const today = new Date();
  const dayCounts = new Map<string, number>();

  if (dateCol) {
    leads.forEach((lead) => {
      const raw = lead.fields[dateCol];
      const parsed = raw ? new Date(raw) : null;
      if (parsed && !isNaN(parsed.getTime())) {
        const key = parsed.toISOString().slice(0, 10);
        dayCounts.set(key, (dayCounts.get(key) || 0) + 1);
      }
    });
  }

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
    buckets.push({ label, count: dayCounts.get(key) || 0 });
  }

  return buckets;
}
