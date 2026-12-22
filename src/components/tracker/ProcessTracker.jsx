import { PHASES, phaseStatus, isPhaseDone } from '@/lib/processTracker';

export default function ProcessTracker({ tracker = {}, role = 'admin', onUpdate }) {
  const canEdit = (owner) => role === 'admin' || role === owner;

  return (
    <div className="space-y-4">
      <h2 className="font-heading text-2xl font-light">Process Tracker</h2>
      <p className="text-sm text-muted-foreground">Step-by-step progress from medical to deployment and after.</p>

      <div className="mt-6 space-y-3">
        {PHASES.map((p, i) => {
          const status = phaseStatus(tracker, p.id);
          const done = isPhaseDone(tracker, p.id);
          const editable = canEdit(p.owner);

          return (
            <div key={p.id} className={`rounded-2xl border p-5 ${done ? 'border-primary/40 bg-primary/5' : 'border-border bg-card'}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">{i + 1}. {p.title}</p>
                  <p className="mt-1 font-medium">{status}</p>
                </div>
                {editable && onUpdate && (
                  <button
                    type="button"
                    className="text-xs text-primary underline"
                    onClick={() => onUpdate(p.id)}
                  >
                    Update
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
