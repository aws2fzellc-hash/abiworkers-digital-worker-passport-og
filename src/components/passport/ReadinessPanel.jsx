import { CheckCircle2, Clock, FileWarning, ListChecks } from 'lucide-react';

function MissingList({ icon: Icon, title, items }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
        <Icon className="h-4 w-4 text-accent" /> {title}
      </div>
      {items.length === 0
        ? <p className="mt-4 text-sm text-muted-foreground">Nothing missing.</p>
        : <ul className="mt-4 space-y-2 text-sm">{items.map((i) => <li key={i} className="flex gap-2"><span className="text-accent">—</span>{i}</li>)}</ul>}
    </div>
  );
}

export default function ReadinessPanel({ completion }) {
  if (completion.isReady) {
    return (
      <div className="flex items-center gap-4 rounded-3xl border border-primary/20 bg-primary/5 p-6">
        <CheckCircle2 className="h-6 w-6 shrink-0 text-primary" />
        <div>
          <p className="font-heading text-xl">Ready Applicant</p>
          <p className="text-sm text-muted-foreground">This profile is complete and is in the Ready Applicants pool.</p>
        </div>
      </div>
    );
  }
  if (completion.isComplete) {
    return (
      <div className="flex items-center gap-4 rounded-3xl border border-accent/40 bg-accent/10 p-6">
        <Clock className="h-6 w-6 shrink-0 text-accent" />
        <div>
          <p className="font-heading text-xl">Awaiting document verification</p>
          <p className="text-sm text-muted-foreground">The profile is complete and signed. It joins the Ready Applicants pool once Abiworkers verifies the documents.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <MissingList icon={FileWarning} title="Missing documents" items={completion.missingDocuments} />
      <MissingList icon={ListChecks} title="Missing requirements" items={completion.missingRequirements} />
    </div>
  );
}