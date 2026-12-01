import { useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import CvDownload from '@/components/docs/CvDownload';
import { format } from 'date-fns';
import { ArrowLeft, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Loader from '@/components/Loader';
import DocSection from '@/components/docs/DocSection';
import CvDocument from '@/components/docs/CvDocument';
import PrivateImage from '@/components/passport/PrivateImage';
import useMe from '@/hooks/useMe';
import { usePassport, useOffice, useEmployeeNumber } from '@/hooks/usePassport';
import { isStaff } from '@/lib/roles';
import { useLanguage } from '@/lib/i18n';
import { CV_FORMATS } from '@/lib/cvText';
import { SECTIONS, OFFICE_SECTIONS, computeCompletion } from '@/lib/passportSchema';

const DOCS = {
  passport: { title: 'Worker Digital Passport', sections: SECTIONS.map((s) => s.id), office: OFFICE_SECTIONS.map((s) => s.id) },
  cv: { title: 'Abiworkers CV', sections: ['personal', 'education', 'experience', 'skills'], office: [] },
  summary: { title: 'Worker Summary Sheet', sections: ['referral', 'personal', 'contact', 'passport', 'preferences'], office: ['application', 'availability', 'medicalStatus', 'package', 'salary', 'visa'] },
  ready: { title: 'Ready Applicant Record', sections: ['contact', 'passport', 'otherDocs', 'media', 'preferences'], office: ['application', 'availability', 'medicalStatus'] },
};

export default function Documents() {
  const { id } = useParams();
  const cvRef = useRef(null);
  const [params, setParams] = useSearchParams();
  const { data: me } = useMe();
  const { data: passport } = usePassport(id);
  const { data: office } = useOffice(id);
  const { t, country } = useLanguage();
  const { data: employeeNumber } = useEmployeeNumber(id, isStaff(me));
  if (!me || !passport) return <Loader />;

  const staff = isStaff(me);
  // Applicants can open their own passport and CV; the other sheets are for staff.
  const types = staff ? Object.keys(DOCS) : ['passport', 'cv'];
  const type = types.includes(params.get('type')) ? params.get('type') : 'passport';
  const doc = DOCS[type];
  const officeData = office || { status: 'Available' };
  const c = computeCompletion(passport, office);
  const cvFormat = CV_FORMATS.some(([key]) => key === params.get('lang')) ? params.get('lang') : 'en';
  const tab = (on) => `whitespace-nowrap rounded-full px-4 py-2 text-sm transition-colors ${on ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link to={staff ? `/console/worker/${id}` : '/'} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {t('Back')}</Link>
        <div className="flex flex-wrap gap-2">
          {type === 'cv' && <CvDownload target={cvRef} name={`Abiworkers-CV-${passport.worker_uid || 'worker'}.pdf`} />}
          <Button className="rounded-full" onClick={() => window.print()}><Printer className="h-4 w-4" /> {t('Print or save as PDF')}</Button>
        </div>
      </div>
      <div className="mb-6 flex gap-1 overflow-x-auto print:hidden">
        {types.map((key) => (
          <button key={key} onClick={() => setParams({ type: key })} className={tab(key === type)}>{t(DOCS[key].title)}</button>
        ))}
      </div>
      {type === 'cv' && (
        <div className="mb-6 flex items-center gap-1 overflow-x-auto print:hidden">
          <span className="me-2 whitespace-nowrap text-xs uppercase tracking-[0.2em] text-muted-foreground">{t('CV language')}</span>
          {CV_FORMATS.map(([key, label]) => (
            <button key={key} onClick={() => setParams({ type: 'cv', lang: key })} className={tab(key === cvFormat)}>{label}</button>
          ))}
        </div>
      )}
      {type === 'cv' ? <div ref={cvRef}><CvDocument passport={passport} office={office} format={cvFormat} /></div> : (
      <article className="rounded-3xl border border-border bg-white p-7 text-neutral-900 sm:p-12 print:rounded-none print:border-0 print:p-0">
        <header className="flex items-start justify-between gap-6 pb-8">
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-neutral-500">Abiworkers · {t(doc.title)}</p>
            <h1 className="mt-4 font-heading text-4xl font-light leading-tight">{passport.full_name || t('Unnamed applicant')}</h1>
            <p className="mt-2 text-sm text-neutral-600">{[country(passport.nationality), officeData.position, officeData.status].filter(Boolean).join(' · ')}</p>
            <p className="mt-4 text-[12px] text-neutral-500">
              {[passport.worker_uid, ...(type === 'cv' ? [] : [passport.application_number, employeeNumber, passport.hr_code])].filter(Boolean).join(' · ')}
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            {passport.profile_picture && <PrivateImage uri={passport.profile_picture} alt="Profile" className="h-32 w-24 rounded-xl" />}
            {type !== 'summary' && passport.full_body_picture && <PrivateImage uri={passport.full_body_picture} alt="Full body" className="hidden h-32 w-24 rounded-xl sm:block print:block" />}
          </div>
        </header>
        {type === 'ready' && (
          <section className="border-t border-neutral-200 py-6 text-[13px]">
            <h2 className="mb-4 font-heading text-lg">Readiness</h2>
            <p>Profile completion: <strong>{c.percent}%</strong> · {c.isReady ? 'In Ready Applicants pool' : c.isComplete ? (c.awaitingOcr ? 'Awaiting document scan confirmation' : 'Awaiting document verification') : 'Not yet ready'}</p>
            <p className="mt-2">Missing documents: {c.missingDocuments.join(', ') || 'None'}</p>
            <p className="mt-2">Missing requirements: {c.missingRequirements.join(', ') || 'None'}</p>
          </section>
        )}
        {SECTIONS.filter((s) => doc.sections.includes(s.id)).map((s) => <DocSection key={s.id} section={s} data={passport} />)}
        {staff && OFFICE_SECTIONS.filter((s) => doc.office.includes(s.id)).map((s) => <DocSection key={s.id} section={s} data={officeData} />)}
        {type === 'passport' && passport.consent_accepted && (
          <section className="border-t border-neutral-200 py-6 text-[13px]">
            <h2 className="mb-3 font-heading text-lg">{t('Declaration & Digital Consent')}</h2>
            <p>{t('Electronically signed by {name} on {date}.', { name: passport.consent_name, date: format(new Date(passport.consent_timestamp), 'dd/MM/yyyy HH:mm') })}</p>
          </section>
        )}
        <footer className="border-t border-neutral-200 pt-5 text-[10px] uppercase tracking-[0.2em] text-neutral-400">
          {t('Generated {date} from the Worker Digital Passport · Property of Abiworkers', { date: format(new Date(), 'dd/MM/yyyy') })}
        </footer>
      </article>
      )}
    </div>
  );
}