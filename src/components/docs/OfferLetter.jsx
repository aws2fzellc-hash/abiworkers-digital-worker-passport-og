import { format } from 'date-fns';
import { formatDate } from '@/lib/passportSchema';

/**
 * Printable / PDF-ready offer letter.
 * Expects plain data objects (no entity fetching).
 */
export default function OfferLetter({ workerName, workerUid, nationality, jobTitle, agencyName, position, salary, offerDate, offerNotes, livingArrangement, locationType }) {
  const name = (workerName || 'Applicant').toUpperCase();
  const salaryText = salary ? `AED ${Number(salary).toLocaleString('en')} per month` : 'As agreed';
  const dated = offerDate ? formatDate(offerDate) : format(new Date(), 'dd/MM/yyyy');

  return (
    <article className="rounded-3xl border border-border bg-white p-8 text-neutral-900 sm:p-12 print:rounded-none print:border-0 print:p-0">
      <header className="border-b border-neutral-200 pb-8">
        <p className="text-[10px] uppercase tracking-[0.35em] text-neutral-500">Abiworkers · Conditional Job Offer</p>
        <h1 className="mt-4 font-heading text-3xl font-light sm:text-4xl">Job Offer Letter</h1>
        <p className="mt-2 text-sm text-neutral-600">Date: {dated}</p>
      </header>

      <section className="mt-8 space-y-4 text-[14px] leading-relaxed">
        <p>Dear <strong>{name}</strong>,</p>
        <p>
          We are pleased to offer you employment under the following terms, subject to document verification,
          medical fitness where required, and any partner-agency or visa requirements.
        </p>

        <div className="my-6 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 text-[13px]">
          <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">Offer summary</p>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div><dt className="text-neutral-500">Position</dt><dd className="font-medium">{position || jobTitle || '—'}</dd></div>
            <div><dt className="text-neutral-500">Job order</dt><dd className="font-medium">{jobTitle || '—'}</dd></div>
            <div><dt className="text-neutral-500">Partner agency</dt><dd className="font-medium">{agencyName || '—'}</dd></div>
            <div><dt className="text-neutral-500">Monthly salary</dt><dd className="font-medium">{salaryText}</dd></div>
            {livingArrangement && <div><dt className="text-neutral-500">Living arrangement</dt><dd className="font-medium">{livingArrangement}</dd></div>}
            {locationType && <div><dt className="text-neutral-500">Location</dt><dd className="font-medium">{locationType}</dd></div>}
            {(workerUid || nationality) && (
              <div className="sm:col-span-2">
                <dt className="text-neutral-500">Applicant</dt>
                <dd className="font-medium">{[workerUid, nationality].filter(Boolean).join(' · ')}</dd>
              </div>
            )}
          </dl>
          {offerNotes && (
            <div className="mt-4 border-t border-neutral-200 pt-4">
              <p className="text-neutral-500">Terms and notes</p>
              <p className="mt-1 whitespace-pre-line">{offerNotes}</p>
            </div>
          )}
        </div>

        <p>
          Please log in to <strong>apply.abiworkers.ae</strong> to <strong>Accept</strong> or <strong>Decline</strong> this offer.
          Accepting this offer confirms your interest; final hiring remains subject to Abiworkers and partner checks.
        </p>
        <p>If you have questions, contact Abiworkers support before responding.</p>
        <p className="pt-4">Yours sincerely,</p>
        <p className="font-medium">Abiworkers Recruitment</p>
      </section>

      <footer className="mt-12 border-t border-neutral-200 pt-5 text-[10px] uppercase tracking-[0.2em] text-neutral-400">
        Generated {format(new Date(), 'dd/MM/yyyy')} · Conditional offer · Property of Abiworkers
      </footer>
    </article>
  );
}
