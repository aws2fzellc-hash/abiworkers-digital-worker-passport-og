const PARTS = [
  ['experience', 'Work experience', 30], ['skills', 'Skills', 25], ['languages', 'Languages', 20],
  ['education', 'Education', 10], ['extras', 'Inside UAE, video, verified', 15],
];

export default function ScorePanel({ passport }) {
  const breakdown = passport.marketability_breakdown || {};
  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">Marketability score</h2>
        <p className="font-heading text-4xl font-light">{passport.marketability_score ?? 0}<span className="text-base text-muted-foreground"> / 100</span></p>
      </div>
      <div className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-5">
        {PARTS.map(([key, label, max]) => (
          <div key={key}>
            <div className="flex justify-between text-xs"><span>{label}</span><span className="text-muted-foreground">{breakdown[key] ?? 0}/{max}</span></div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary" style={{ width: `${((breakdown[key] ?? 0) / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}