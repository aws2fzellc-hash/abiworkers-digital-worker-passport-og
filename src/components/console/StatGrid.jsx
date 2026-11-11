export default function StatGrid({ title, stats, className = 'lg:grid-cols-4' }) {
  return (
    <section className="mt-8">
      {title && <h2 className="font-heading text-2xl font-light">{title}</h2>}
      <div className={`grid grid-cols-2 gap-3 ${title ? 'mt-4' : ''} ${className}`}>
        {stats.map(([label, n]) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-5">
            <p className="font-heading text-4xl font-light">{n}</p>
            <p className="mt-1 text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}