"use client";

import { useMemo, useState } from "react";
import { Lead } from "@/lib/sheets";
import { STATUS_STAGES } from "@/lib/metrics";
import StatusBadge from "./StatusBadge";

interface Props {
  leads: Lead[];
  statusColumn: string | null;
  onStatusChange: (rowNumber: number, newStatus: string) => Promise<void>;
}

export default function LeadsTable({ leads, statusColumn, onStatusChange }: Props) {
  const [query, setQuery] = useState("");
  const [savingRow, setSavingRow] = useState<number | null>(null);

  const headers = useMemo(() => Object.keys(leads[0]?.fields ?? {}), [leads]);

  const filtered = useMemo(() => {
    if (!query.trim()) return leads;
    const q = query.toLowerCase();
    return leads.filter((lead) =>
      Object.values(lead.fields).some((v) => v.toLowerCase().includes(q))
    );
  }, [leads, query]);

  async function handleChange(rowNumber: number, value: string) {
    setSavingRow(rowNumber);
    try {
      await onStatusChange(rowNumber, value);
    } finally {
      setSavingRow(null);
    }
  }

  return (
    <div className="rounded-lg border border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border p-3">
        <span className="font-display text-sm font-semibold uppercase tracking-wide text-muted">
          Leads
        </span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search leads…"
          className="w-48 rounded-md border border-border bg-surface2 px-3 py-1.5 text-sm text-text placeholder:text-muted focus:outline-none"
        />
      </div>

      <div className="max-h-[520px] overflow-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="sticky top-0 bg-surface2">
            <tr>
              {headers.map((h) => (
                <th
                  key={h}
                  className="whitespace-nowrap border-b border-border px-3 py-2 text-left font-medium text-muted"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((lead) => (
              <tr key={lead.rowNumber} className="hover:bg-surface2/60">
                {headers.map((h) => (
                  <td key={h} className="whitespace-nowrap border-b border-border/60 px-3 py-2 text-text">
                    {statusColumn && h === statusColumn ? (
                      <div className="flex items-center gap-2">
                        <select
                          value={
                            STATUS_STAGES.includes(lead.fields[h] as any)
                              ? lead.fields[h]
                              : "New"
                          }
                          disabled={savingRow === lead.rowNumber}
                          onChange={(e) => handleChange(lead.rowNumber, e.target.value)}
                          className="rounded-md border border-border bg-surface2 px-1.5 py-1 text-xs text-text focus:outline-none disabled:opacity-50"
                        >
                          {STATUS_STAGES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <StatusBadge status={lead.fields[h]} />
                      </div>
                    ) : (
                      lead.fields[h] || <span className="text-muted">—</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={headers.length} className="px-3 py-8 text-center text-muted">
                  No leads match “{query}”.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
