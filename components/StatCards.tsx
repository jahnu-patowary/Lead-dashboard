interface Card {
  label: string;
  value: string;
  accent?: string;
}

export default function StatCards({ cards }: { cards: Card[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className="rounded-lg border border-border bg-surface p-4">
          <div className="text-xs uppercase tracking-wide text-muted">{c.label}</div>
          <div
            className="mt-2 font-mono text-2xl font-medium"
            style={{ color: c.accent || "#E6EDF3" }}
          >
            {c.value}
          </div>
        </div>
      ))}
    </div>
  );
}
