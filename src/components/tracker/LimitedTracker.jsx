import { PHASES, phaseStatus } from '@/lib/processTracker';

const EMPLOYER_PHASES = ['visa', 'arrival', 'uae_onboarding', 'employment'];
const SELLER_PHASES = ['embassy', 'visa'];

export default function LimitedTracker({ tracker = {}, role = 'employer' }) {
  const allowed = role === 'seller' ? SELLER_PHASES : EMPLOYER_PHASES;
  const phases = PHASES.filter((p) => allowed.includes(p.id));

  return (
    <div className="space-y-4">
      <h2 className="font-heading text-2xl font-light">Process Status</h2>
      <p className="text-sm text-muted-foreground">Relevant milestones for your role.</p>
      <div className="mt-4 space-y-3">
        {phases.map((p) => (
          <div key={p.id} className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">{p.title}</p>
            <p className="mt-1 font-medium">{phaseStatus(tracker, p.id)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
