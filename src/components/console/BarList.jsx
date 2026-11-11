export default function BarList({ title, rows }) {
  const max = Math.max(1, ...rows.map(([, n]) => n));
  return (
    <div className="rounded-3xl border border-border bg-card p-6">
      <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">{title}</h2>
      {rows.length === 0 && <p className="mt-5 text-sm text-muted-foreground">No data yet.</p>}
      <div className="mt-5 space-y-4">
        {rows.map(([label, n]) => (
          <div key={label}>
            <div className="flex justify-between text-sm"><span>{label}</span><span className="text-muted-foreground">{n}</span></div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${(n / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}