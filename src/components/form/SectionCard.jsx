import { Check, ChevronDown } from 'lucide-react';

// One step of the application. Only the open step shows its questions.
export default function SectionCard({ id, title, blurb, number, done, open, onToggle, children }) {
  const badge = done ? 'bg-primary text-primary-foreground' : open ? 'bg-secondary text-secondary-foreground' : 'bg-muted text-muted-foreground';
  return (
    <section id={`section-${id}`} className={`scroll-mt-32 rounded-3xl border bg-card transition-colors ${open ? 'border-primary shadow-sm' : 'border-border'}`}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-4 p-4 text-left sm:px-6">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-medium ${badge}`}>
          {done ? <Check className="h-4 w-4" /> : number}
        </span>
        <span className="min-w-0 flex-1 font-heading text-xl font-light leading-tight">{title}</span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-primary transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-4 pb-5 sm:px-6 sm:pb-7">
          <p className="mb-5 text-sm leading-relaxed text-muted-foreground">{blurb}</p>
          {children}
        </div>
      )}
    </section>
  );
}