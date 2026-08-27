import { STATUS_STAGES, STATUS_COLORS } from "@/lib/metrics";

interface Props {
  counts: Record<string, number>;
  total: number;
}

export default function PipelineRail({ counts, total }: Props) {
  return (
    <div className="w-full rounded-lg border border-border bg-surface p-5">
      <div className="mb-4 flex items-baseline justify-between">
        <span className="font-display text-sm font-semibold uppercase tracking-wide text-muted">
          Pipeline
        </span>
        <span className="font-mono text-xs text-muted">{total} total</span>
      </div>

      <div className="flex items-stretch gap-0">
        {STATUS_STAGES.map((stage, i) => {
          const count = counts[stage] ?? 0;
          const pct = total > 0 ? (count / total) * 100 : 0;
          const color = STATUS_COLORS[stage];
          return (
            <div key={stage} className="flex flex-1 flex-col items-stretch">
              <div className="flex items-center">
                <div
                  className="h-2 flex-1 rounded-full"
                  style={{
                    backgroundColor: color,
                    opacity: 0.25 + Math.min(pct / 100, 1) * 0.75,
                  }}
                />
                {i < STATUS_STAGES.length - 1 && (
                  <div className="mx-1 h-1.5 w-1.5 rotate-45 border-t border-r border-border" />
                )}
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="font-mono text-2xl font-medium text-text">{count}</span>
                <span className="text-xs text-muted">{stage}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
