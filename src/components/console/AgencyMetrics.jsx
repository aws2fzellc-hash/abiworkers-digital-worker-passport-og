export default function AgencyMetrics({ agency, metrics }) {
  const submitted = metrics?.submitted[agency.name] || 0;
  const selected = metrics?.selected[agency.name] || 0;
  const activeReferred = metrics?.activeReferred?.[agency.name] || 0;
  const closedReferred = metrics?.closedReferred?.[agency.name] || 0;
  const stats = [
    ['Job orders', metrics?.orders[agency.id] || 0],
    ['Filled', metrics?.filled[agency.id] || 0],
    ['Active referred', activeReferred],
    ['Closed referred', closedReferred],
    ['Unique workers submitted', submitted],
    ['Unique workers selected', selected],
    ['Selection rate', submitted ? `${Math.min(100, Math.round((selected / submitted) * 100))}%` : '–'],
  ];
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4 sm:grid-cols-3 lg:grid-cols-7">
      {stats.map(([label, value]) => (
        <div key={label}>
          <p className="font-heading text-2xl font-light">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      ))}
    </div>
  );
}
