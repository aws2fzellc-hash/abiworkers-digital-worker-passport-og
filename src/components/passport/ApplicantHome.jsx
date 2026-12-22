import { Link } from 'react-router-dom';
import { FileText, MessageSquareWarning, ArrowRight } from 'lucide-react';
import PassportCard from '@/components/passport/PassportCard';
import ReadinessPanel from '@/components/passport/ReadinessPanel';
import SectionChecklist from '@/components/passport/SectionChecklist';
import ApplicantOffers from '@/components/passport/ApplicantOffers';
import AnnouncementsBanner from '@/components/passport/AnnouncementsBanner';
import StatusTimeline from '@/components/passport/StatusTimeline';
import ProcessTracker from '@/components/tracker/ProcessTracker';
import { computeCompletion } from '@/lib/passportSchema';
import { useLanguage } from '@/lib/i18n';

function getNextStep(status, completion) {
  const s = status || 'Available';
  if (completion.percent < 80) return { title: 'Complete your profile', desc: 'Finish the remaining sections so you can be matched to jobs.', action: '/passport/edit', label: 'Continue profile' };
  if (s === 'Available' || s === 'Under Review') return { title: 'We’re reviewing your profile', desc: 'Our team is checking your documents. You’ll be notified once you’re ready for selection.', action: null };
  if (s === 'Selected') return { title: 'You’ve been selected', desc: 'Next steps (visa, training, etc.) will appear in your process tracker below.', action: null };
  if (s === 'Hired') return { title: 'Congratulations — you’re hired!', desc: 'Check your process tracker for deployment details.', action: null };
  if (s === 'Deployed') return { title: 'You’re deployed', desc: 'Welcome to the UAE. See the tracker for onboarding steps.', action: null };
  if (['Rejected', 'Cancelled', 'Back Out', 'Resigned'].includes(s)) return { title: 'Application closed', desc: 'Contact Abiworkers if you have questions about your status.', action: null };
  return { title: 'Your application is in progress', desc: 'Check the status timeline and process tracker for details.', action: null };
}

export default function ApplicantHome({ passport, office }) {
  const { t } = useLanguage();
  const completion = computeCompletion(passport, office);
  const tracker = office?.process_tracker || {};
  const next = getNextStep(office?.status, completion);

  return (
    <div className="space-y-8">
      <AnnouncementsBanner />

      {/* Clear Next Step */}
      <div className="rounded-3xl border border-primary/30 bg-primary/5 p-6">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Your next step</p>
        <h2 className="mt-1 font-heading text-2xl font-light">{next.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{next.desc}</p>
        {next.action && (
          <Link to={next.action} className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">
            {next.label} <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>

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
