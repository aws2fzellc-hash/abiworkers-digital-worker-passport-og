import { STATUSES } from '@/lib/passportSchema';

const FLOW = ['Available', 'Under Review', 'Selected', 'Hired', 'Deployed'];
const CLOSED = ['Rejected', 'Cancelled', 'Back Out', 'Resigned'];

export default function StatusTimeline({ status }) {
  const current = status || 'Available';
  const isClosed = CLOSED.includes(current);
  const idx = FLOW.indexOf(current);

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Application status</p>
      <h2 className="mt-1 font-heading text-2xl font-light">{current}</h2>
      {isClosed ? (
        <p className="mt-3 text-sm text-muted-foreground">This application is closed ({current}). Contact Abiworkers if you have questions.</p>
      ) : (
        <div className="mt-5 flex flex-wrap gap-2">
          {FLOW.map((s, i) => {
            const done = idx >= 0 && i <= idx;
            const active = s === current;
            return (
              <div
                key={s}
                className={`rounded-full px-4 py-2 text-xs font-medium ${
                  active ? 'bg-primary text-primary-foreground' : done ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'
                }`}
              >
                {s}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
