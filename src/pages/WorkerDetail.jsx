import { Link, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, FileText, Pencil } from 'lucide-react';
import Loader from '@/components/Loader';
import PassportCard from '@/components/passport/PassportCard';
import ReadinessPanel from '@/components/passport/ReadinessPanel';
import SectionChecklist from '@/components/passport/SectionChecklist';
import OfficePanel from '@/components/console/OfficePanel';
import OnboardingChecklist from '@/components/console/OnboardingChecklist';
import DocumentReminderButton from '@/components/console/DocumentReminderButton';
import HistoryPanel from '@/components/console/HistoryPanel';
import SubmissionHistory from '@/components/console/SubmissionHistory';
import ScorePanel from '@/components/console/ScorePanel';
import SkillAssessmentPanel from '@/components/console/SkillAssessmentPanel';
import ProcessTracker from '@/components/tracker/ProcessTracker';
import useMe from '@/hooks/useMe';
import { usePassport, useOffice } from '@/hooks/usePassport';
import { isFullAdmin } from '@/lib/roles';
import { computeCompletion } from '@/lib/passportSchema';

const OUTPUTS = [['passport', 'Digital Passport'], ['cv', 'Abiworkers CV'], ['summary', 'Summary Sheet'], ['ready', 'Ready Applicant Record']];
const pill = 'inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground';

export default function WorkerDetail() {
  const { id } = useParams();
  const qc = useQueryClient();
  const { data: me } = useMe();
  const { data: passport } = usePassport(id);
  const office = useOffice(id);
  if (!me || !passport || office.isLoading) return <Loader />;

  const tracker = office.data?.process_tracker || {};

  return (
    <div className="space-y-8">
      <Link to="/console" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> All workers</Link>
      <PassportCard staff passport={passport} status={office.data?.status} completion={computeCompletion(passport, office.data)} />
      <p className="text-sm text-muted-foreground">Applied via <span className="font-medium text-foreground">{passport.applied_via || '—'}</span> · Source <span className="font-medium text-foreground">{passport.source || '—'}</span></p>
      <div className="flex flex-wrap items-start gap-3">
        <Link to={`/passport/edit?id=${id}`} className={pill}><Pencil className="h-4 w-4" /> Edit profile</Link>
        {OUTPUTS.map(([type, label]) => (
          <Link key={type} to={`/documents/${id}?type=${type}`} className={pill}><FileText className="h-4 w-4" /> {label}</Link>
        ))}
        <DocumentReminderButton workerId={id} />
      </div>
      <ReadinessPanel completion={computeCompletion(passport, office.data)} />
      <OnboardingChecklist office={office.data} />
      <ProcessTracker tracker={tracker} role="admin" workerId={id} location={passport.location_type} onSaved={() => office.refetch()} />
      <ScorePanel passport={passport} />
      <SkillAssessmentPanel passport={passport} me={me} />
      <OfficePanel key={office.data?.id || 'new'} passport={passport} office={office.data} me={me} canAdmin={isFullAdmin(me)} />
      <SectionChecklist passport={passport} editBase={`/passport/edit?id=${id}&`} />
      <SubmissionHistory filter={{ worker_id: id }} />
      <HistoryPanel workerId={id} />
    </div>
  );
}
