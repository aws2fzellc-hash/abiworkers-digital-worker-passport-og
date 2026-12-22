import { Check, Circle } from 'lucide-react';
import { onboardingProgress } from '@/lib/onboarding';

export default function OnboardingChecklist({ office }) {
  const { steps, done, total, percent } = onboardingProgress(office);
  const isHiredPath = ['Hired', 'Deployed', 'Selected'].includes(office?.status);

  if (!isHiredPath && done === 0) {
    return (
      <section className="rounded-3xl border border-dashed border-border bg-card/40 p-6">
        <h2 className="font-heading text-2xl font-light">Onboarding & deployment</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Checklist appears when this worker is Selected, Hired, or Deployed. Fill medical, visa, and deployment fields in the Office record below.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-accent">Post-hire pipeline</p>
          <h2 className="mt-2 font-heading text-2xl font-light">Onboarding & visa tracking</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {done} of {total} steps complete · Update details in the Office record sections below.
          </p>
        </div>
        <p className="font-heading text-3xl font-light">{percent}%</p>
      </div>

      <div className="mt-5 h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${percent}%` }} />
      </div>

      <ul className="mt-6 space-y-2">
        {steps.map((step) => (
          <li
            key={step.id}
            className={`flex items-start gap-3 rounded-2xl border px-4 py-3 ${step.complete ? 'border-primary/30 bg-primary/5' : 'border-border bg-background/50'}`}
          >
            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${step.complete ? 'bg-primary text-primary-foreground' : 'border border-border text-muted-foreground'}`}>
              {step.complete ? <Check className="h-3 w-3" /> : <Circle className="h-2.5 w-2.5 opacity-40" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-medium ${step.complete ? 'text-foreground' : 'text-muted-foreground'}`}>{step.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{step.detail}</p>
            </div>
            <a href={`#office-${step.section}`} className="shrink-0 text-xs font-medium text-primary underline-offset-4 hover:underline">
              Edit
            </a>
          </li>
        ))}
      </ul>

      {office?.deployment_owner && (
        <p className="mt-4 text-xs text-muted-foreground">Deployment owner: {office.deployment_owner}</p>
      )}
    </section>
  );
}
