import { Check } from 'lucide-react';

export default function SectionCard({ id, title, blurb, number, done, children }) {
  return (
    <section id={`section-${id}`} className="scroll-mt-28 rounded-3xl border border-border bg-card/60 p-5 transition-shadow duration-300 sm:p-7">
      <div className="flex items-start gap-4">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs ${done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
          {done ? <Check className="h-4 w-4" /> : number}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-2xl font-light leading-tight">{title}</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">{blurb}</p>
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}