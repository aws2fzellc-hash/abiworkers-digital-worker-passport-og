import useAgencyMetrics from '@/hooks/useAgencyMetrics';

const pct = (a, b) => Math.round((a / b) * 100);

// Plain-language readings of the dashboard numbers.
export default function StrategicObservations({ facts }) {
  const { data: metrics } = useAgencyMetrics();
  const { total, ready, open, availableNow, notAvailable, submitted, selected, events, reservations } = facts;
  const top = Object.entries(metrics?.selected || {}).filter(([name]) => name && name !== 'undefined').sort((a, b) => b[1] - a[1])[0];
  const notes = [
    total > 0 && `${ready} of ${total} workers are ready (${pct(ready, total)}%).${pct(ready, total) < 50 ? ' Most profiles still need completion, a signed declaration or document verification.' : ''}`,
    open > 0 && (open > availableNow
      ? `Demand is ahead of supply: ${open} open job orders against ${availableNow} workers marked available now.`
      : `${availableNow} workers are marked available now for ${open} open job orders.`),
    notAvailable > 0 && `${notAvailable} workers are marked not available and are left out of matching.`,
    submitted > 0 && `${selected} of ${submitted} submitted workers were selected (${Math.min(100, pct(selected, submitted))}%).`,
    events > submitted && `${events - submitted} submissions were repeats of a worker already submitted before.`,
    reservations > 0 && `${reservations} workers are on hold under active reservations and cannot be offered to other job orders.`,
    top && `${top[0]} leads the agencies with ${top[1]} workers selected.`,
  ].filter(Boolean);

  return (
    <section className="mt-10">
      <h2 className="font-heading text-2xl font-light">Strategic observations</h2>
      <div className="mt-4 rounded-3xl border border-border bg-card p-6">
        {notes.length === 0 && <p className="text-sm text-muted-foreground">Not enough activity yet to draw observations.</p>}
        <ul className="space-y-3">
          {notes.map((n) => (
            <li key={n} className="flex gap-3 text-sm"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{n}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}