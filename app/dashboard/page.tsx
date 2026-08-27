"use client";

import { useEffect, useMemo, useState } from "react";
import { Lead } from "@/lib/sheets";
import {
  detectColumns,
  computeStatusCounts,
  computeSourceCounts,
  computeConversionRate,
  computeTimeline,
} from "@/lib/metrics";
import PipelineRail from "@/components/PipelineRail";
import StatCards from "@/components/StatCards";
import SourceBreakdown from "@/components/SourceBreakdown";
import TimelineChart from "@/components/TimelineChart";
import LeadsTable from "@/components/LeadsTable";

export default function DashboardPage() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setError(null);
    try {
      const res = await fetch("/api/leads", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load leads.");
      setLeads(data.leads);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load leads.");
    }
  }

  useEffect(() => {
    load();
  }, []);

  const columns = useMemo(() => detectColumns(leads ?? []), [leads]);

  const statusCounts = useMemo(
    () => computeStatusCounts(leads ?? [], columns.status),
    [leads, columns.status]
  );
  const sourceCounts = useMemo(
    () => computeSourceCounts(leads ?? [], columns.source),
    [leads, columns.source]
  );
  const timeline = useMemo(
    () => computeTimeline(leads ?? [], columns.date, 14),
    [leads, columns.date]
  );

  const total = leads?.length ?? 0;
  const conversionRate = computeConversionRate(statusCounts, total);
  const last7 = timeline.slice(-7).reduce((sum, d) => sum + d.count, 0);

  async function handleStatusChange(rowNumber: number, newStatus: string) {
    if (!columns.status) return;
    setLeads((prev) =>
      prev
        ? prev.map((l) =>
            l.rowNumber === rowNumber
              ? { ...l, fields: { ...l.fields, [columns.status as string]: newStatus } }
              : l
          )
        : prev
    );
    const res = await fetch("/api/leads/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rowNumber, column: columns.status, value: newStatus }),
    });
    if (!res.ok) {
      // Revert and refetch on failure so the UI reflects the sheet's real state.
      await load();
    }
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="max-w-md rounded-lg border border-border bg-surface p-6 text-center">
          <div className="font-display text-lg font-semibold text-text">
            Couldn&rsquo;t load leads
          </div>
          <p className="mt-2 text-sm text-muted">{error}</p>
          <button
            onClick={load}
            className="mt-4 rounded-md border border-border bg-surface2 px-4 py-2 text-sm text-text hover:bg-surface2/70"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!leads) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span className="font-mono text-sm text-muted">Loading leads…</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-5 sm:p-8">
      <header className="flex items-baseline justify-between">
        <h1 className="font-display text-2xl font-semibold text-text">Lead Dashboard</h1>
        <span className="font-mono text-xs text-muted">
          synced from Google Sheets
        </span>
      </header>

      <PipelineRail counts={statusCounts} total={total} />

      <StatCards
        cards={[
          { label: "Total leads", value: String(total) },
          { label: "Converted", value: String(statusCounts["Converted"] ?? 0), accent: "#34D399" },
          { label: "Conversion rate", value: `${conversionRate}%`, accent: "#F5A524" },
          { label: "Last 7 days", value: String(last7) },
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="mb-2 font-display text-sm font-semibold uppercase tracking-wide text-muted">
            Leads by source
          </div>
          <SourceBreakdown counts={sourceCounts} />
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <div className="mb-2 font-display text-sm font-semibold uppercase tracking-wide text-muted">
            Leads, last 14 days
          </div>
          <TimelineChart data={timeline} />
        </div>
      </div>

      <LeadsTable leads={leads} statusColumn={columns.status} onStatusChange={handleStatusChange} />
    </div>
  );
}
