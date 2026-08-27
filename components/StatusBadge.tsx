import { STATUS_COLORS } from "@/lib/metrics";

export default function StatusBadge({ status }: { status: string }) {
  const color = STATUS_COLORS[status] || "#8B98A5";
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium"
      style={{
        borderColor: color + "55",
        backgroundColor: color + "14",
        color,
      }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
      {status || "—"}
    </span>
  );
}
