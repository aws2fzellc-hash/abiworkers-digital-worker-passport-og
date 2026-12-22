import { Link } from 'react-router-dom';
import { FileText, MessageSquareWarning } from 'lucide-react';
import PassportCard from '@/components/passport/PassportCard';
import ReadinessPanel from '@/components/passport/ReadinessPanel';
import SectionChecklist from '@/components/passport/SectionChecklist';
import ApplicantOffers from '@/components/passport/ApplicantOffers';
import AnnouncementsBanner from '@/components/passport/AnnouncementsBanner';
import StatusTimeline from '@/components/passport/StatusTimeline';
import ProcessTracker from '@/components/tracker/ProcessTracker';
import { computeCompletion } from '@/lib/passportSchema';
import { useLanguage } from '@/lib/i18n';

export default function ApplicantHome({ passport, office }) {
  const { t } = useLanguage();
  const completion = computeCompletion(passport, office);
  const tracker = office?.process_tracker || {};

  return (
    <div className="space-y-8">
      <AnnouncementsBanner />
      <StatusTimeline status={office?.status} />
      <ProcessTracker tracker={tracker} role="worker" />
      <PassportCard passport={passport} status={office?.status} completion={completion} />
      {office?.info_request && (
        <div className="flex gap-4 rounded-3xl border border-accent/40 bg-accent/10 p-6">
          <MessageSquareWarning className="h-5 w-5 shrink-0 text-accent" />
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{t('Message from Abiworkers')}</p>
            <p className="mt-2 whitespace-pre-line text-sm">{office.info_request}</p>
          </div>
        </div>
      )}
      <ApplicantOffers />
      <ReadinessPanel completion={completion} />
      <SectionChecklist passport={passport} />
      <div className="flex flex-wrap gap-3">
        {[['passport', 'View my Digital Passport'], ['cv', 'View my Abiworkers CV']].map(([type, label]) => (
          <Link key={type} to={`/documents/${passport.id}?type=${type}`} className="inline-flex items-center gap-2 rounded-full border border-primary px-6 py-3 text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground">
            <FileText className="h-4 w-4" /> {t(label)}
          </Link>
        ))}
      </div>
    </div>
  );
}
