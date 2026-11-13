import { format as formatDay } from 'date-fns';
import CvSidebar from '@/components/docs/CvSidebar';
import CvMain from '@/components/docs/CvMain';
import { CV_FOOTER, arabic, cvLabel } from '@/lib/cvText';

// The Abiworkers CV: a branded two-column page that prints on A4, in English, Arabic or both.
// It shows the Worker ID and leaves out contact details and the employee number on purpose.
export default function CvDocument({ passport, office, format = 'en' }) {
  const L = cvLabel(format);
  const headline = office?.position || (passport.preferred_positions || []).map(L).join(' · ');
  return (
    <article dir={format === 'ar' ? 'rtl' : 'ltr'} data-no-tracking={format === 'en' ? undefined : ''}
      className="overflow-hidden rounded-3xl border border-border bg-white text-neutral-900 print:rounded-none print:border-0">
      <header className="border-b-4 border-primary bg-secondary px-7 py-8 text-secondary-foreground sm:px-10 [-webkit-print-color-adjust:exact] [print-color-adjust:exact]">
        <p className="text-[10px] uppercase tracking-[0.35em] text-primary">Abiworkers · {L('Curriculum Vitae')}</p>
        <h1 className="mt-3 font-heading text-3xl font-light leading-tight sm:text-4xl">{passport.full_name || 'Unnamed applicant'}</h1>
        {headline && <p className="mt-2 text-sm text-secondary-foreground/80">{headline}</p>}
        {passport.worker_uid && <p className="mt-3 text-[11px] tracking-[0.15em] text-secondary-foreground/60">{L('Worker ID')}: {passport.worker_uid}</p>}
      </header>
      <div className="grid sm:grid-cols-[15rem_1fr] print:grid-cols-[15rem_1fr]">
        <CvSidebar passport={passport} L={L} format={format} />
        <CvMain passport={passport} L={L} format={format} />
      </div>
      <footer className="break-inside-avoid border-t border-neutral-200 px-7 py-4 sm:px-10">
        <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-400">{L('Generated')}: {formatDay(new Date(), 'dd/MM/yyyy')}</p>
        {format !== 'ar' && <p dir="ltr" className="mt-2 text-[11px] leading-relaxed text-neutral-500">{CV_FOOTER}</p>}
        {format !== 'en' && <p dir="rtl" className="mt-2 text-[11px] leading-relaxed text-neutral-500">{arabic(CV_FOOTER)}</p>}
      </footer>
    </article>
  );
}