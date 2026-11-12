import { format } from 'date-fns';
import CvSidebar from '@/components/docs/CvSidebar';
import CvMain from '@/components/docs/CvMain';

// The Abiworkers CV: a branded two-column page that prints on A4. It leaves out contact details on purpose.
export default function CvDocument({ passport, office }) {
  const headline = office?.position || (passport.preferred_positions || []).join(' · ');
  return (
    <article className="overflow-hidden rounded-3xl border border-border bg-white text-neutral-900 print:rounded-none print:border-0">
      <header className="border-b-4 border-primary bg-secondary px-7 py-8 text-secondary-foreground sm:px-10 [-webkit-print-color-adjust:exact] [print-color-adjust:exact]">
        <p className="text-[10px] uppercase tracking-[0.35em] text-primary">Abiworkers · Curriculum Vitae</p>
        <h1 className="mt-3 font-heading text-3xl font-light leading-tight sm:text-4xl">{passport.full_name || 'Unnamed applicant'}</h1>
        {headline && <p className="mt-2 text-sm text-secondary-foreground/80">{headline}</p>}
        {passport.worker_uid && <p className="mt-3 text-[11px] tracking-[0.15em] text-secondary-foreground/60">Worker ID {passport.worker_uid}</p>}
      </header>
      <div className="grid sm:grid-cols-[15rem_1fr] print:grid-cols-[15rem_1fr]">
        <CvSidebar passport={passport} />
        <CvMain passport={passport} />
      </div>
      <footer className="border-t border-neutral-200 px-7 py-4 text-[10px] uppercase tracking-[0.2em] text-neutral-400 sm:px-10">
        Generated {format(new Date(), 'dd/MM/yyyy')} · Contact Abiworkers to interview this worker
      </footer>
    </article>
  );
}