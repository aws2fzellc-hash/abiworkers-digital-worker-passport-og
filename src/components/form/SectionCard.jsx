import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export default function SectionCard({ id, title, blurb, number, done, collapsible = false, children }) {
  const [open, setOpen] = useState(!collapsible);
  const Header = collapsible ? 'button' : 'div';
  return (
    <section id={`section-${id}`} className="scroll-mt-28 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-7">
      <Header {...(collapsible ? { type: 'button', onClick: () => setOpen((o) => !o), 'aria-expanded': open } : {})} className="flex w-full items-start gap-4 text-left">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs ${done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
          {done ? <Check className="h-4 w-4" /> : number}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-heading text-2xl font-light leading-tight">{title}</span>
          <span className="mt-1.5 block text-sm text-muted-foreground">{blurb}</span>
        </span>
        {collapsible && <ChevronDown className={`mt-2 h-5 w-5 shrink-0 text-primary transition-transform ${open ? 'rotate-180' : ''}`} />}
      </Header>
      {open && <div className="mt-6">{children}</div>}
    </section>
  );
}