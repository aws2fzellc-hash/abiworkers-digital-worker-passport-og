import { CheckCircle2, Clock, FileWarning, ListChecks } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

function MissingList({ icon: Icon, title, items }) {
  const { t } = useLanguage();
  return (
    <div className="rounded-3xl border border-border bg-card p-6">
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
        <Icon className="h-4 w-4 text-accent" /> {t(title)}
      </div>
      {items.length === 0
        ? <p className="mt-4 text-sm text-muted-foreground">{t('Nothing missing.')}</p>
        : <ul className="mt-4 space-y-2 text-sm">{items.map((i) => <li key={i} className="flex gap-2"><span className="text-accent">—</span>{t(i)}</li>)}</ul>}
    </div>
  );
}

function Banner({ icon: Icon, tone, title, text }) {
  const { t } = useLanguage();
  return (
    <div className={`flex items-center gap-4 rounded-3xl border p-6 ${tone}`}>
      <Icon className="h-6 w-6 shrink-0 text-primary" />
      <div>
        <p className="font-heading text-xl">{t(title)}</p>
        <p className="text-sm text-muted-foreground">{t(text)}</p>
      </div>
    </div>
  );
}

export default function ReadinessPanel({ completion }) {
  if (completion.isReady) {
    return <Banner icon={CheckCircle2} tone="border-primary/20 bg-primary/5" title="Ready Applicant" text="This profile is complete and is in the Ready Applicants pool." />;
  }
  if (completion.isComplete) {
    if (completion.awaitingOcr) return <Banner icon={Clock} tone="border-accent/40 bg-accent/10" title="Awaiting document scan confirmation" text="Staff verified the documents. The automated document check has not passed yet." />;
    return <Banner icon={Clock} tone="border-accent/40 bg-accent/10" title="Awaiting document verification" text="The profile is complete and signed. Both staff verification and the automated document check must pass before it is ready." />;
  }
  if (completion.percent === 100) return <Banner icon={FileWarning} tone="border-accent/40 bg-accent/10" title="Profile needs corrections" text="All required fields are filled, but one or more fields do not pass validation." />;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <MissingList icon={FileWarning} title="Missing documents" items={completion.missingDocuments} />
      <MissingList icon={ListChecks} title="Missing requirements" items={completion.missingRequirements} />
    </div>
  );
}