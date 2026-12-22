import { Link } from 'react-router-dom';
import { User } from 'lucide-react';
import PrivateImage from '@/components/passport/PrivateImage';
import { SKILLS, ageFrom, formatDate } from '@/lib/passportSchema';

export default function ReadyCard({ worker, office }) {
  const ready = worker.readiness_status === 'READY' && office?.documents_verified === true;
  const age = ageFrom(worker.date_of_birth);
  const topSkills = SKILLS.filter((s) => worker.skills?.[s] >= 2);
  const availability = office?.availability_status === 'Available From Date' && office.available_from
    ? `From ${formatDate(office.available_from)}` : office?.availability_status || 'Availability not set';
  const displayName = (worker.full_name || 'Unnamed applicant').toUpperCase();

  const facts = [
    ['Preferred work', (worker.preferred_positions || []).join(', ')],
    ['Expected salary', worker.expected_salary ? `AED ${worker.expected_salary}` : ''],
    ['Arrangement', [worker.living_arrangement, worker.preferred_day_off && `Day off: ${worker.preferred_day_off}`].filter(Boolean).join(' · ')],
    ['Strong skills', topSkills.join(', ')],
  ].filter(([, v]) => v);

  return (
    <Link to={`/console/worker/${worker.id}`} className="group flex gap-4 rounded-3xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
      <div className="flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-muted">
        {worker.profile_picture ? <PrivateImage uri={worker.profile_picture} alt={displayName} className="h-full w-full" /> : <User className="h-6 w-6 text-muted-foreground" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <p className="font-heading text-xl">{displayName}</p>
          <span className="rounded-full border border-accent px-2.5 py-1 text-[11px]">Score {worker.marketability_score ?? 0}</span>
          <span className={`rounded-full px-2.5 py-1 text-[11px] ${ready ? 'bg-primary text-primary-foreground' : 'bg-accent/20 text-accent-foreground'}`}>
            {ready ? 'Ready' : 'Awaiting verification'}
          </span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{[worker.worker_uid, worker.nationality, age !== '' && `${age} yrs`, worker.location_type].filter(Boolean).join(' · ')}</p>
        <p className="mt-2 text-xs font-medium text-primary">{availability} · {office?.status || 'Available'}</p>
        <dl className="mt-3 space-y-1 text-sm">
          {facts.map(([label, value]) => (
            <div key={label} className="flex gap-2"><dt className="shrink-0 text-muted-foreground">{label}:</dt><dd className="min-w-0">{value}</dd></div>
          ))}
        </dl>
      </div>
    </Link>
  );
}
