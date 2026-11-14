import { Link } from 'react-router-dom';
import { User } from 'lucide-react';
import PrivateImage from '@/components/passport/PrivateImage';
import { ageFrom } from '@/lib/passportSchema';
import { MATCH_PARTS } from '@/lib/jobOrders';

export default function MatchCard({ worker, added, busy, onAdd }) {
  const age = ageFrom(worker.date_of_birth);
  return (
    <Link to={`/console/worker/${worker.id}`} className="flex gap-4 rounded-3xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
      <div className="flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-muted">
        {worker.profile_picture ? <PrivateImage uri={worker.profile_picture} alt={worker.full_name} className="h-full w-full" /> : <User className="h-6 w-6 text-muted-foreground" />}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="font-heading text-xl">{worker.full_name || 'Unnamed applicant'}</p>
          <p className="shrink-0 font-heading text-3xl font-light text-primary">{worker.match}<span className="text-sm text-muted-foreground">%</span></p>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{[worker.worker_uid, worker.nationality, age !== '' && `${age} yrs`, worker.location_type].filter(Boolean).join(' · ')}</p>
        <p className="mt-2 text-xs font-medium text-primary">
          {[worker.availability_status || 'Availability not set', worker.status, worker.expected_salary && `Expects AED ${worker.expected_salary}`].filter(Boolean).join(' · ')}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {MATCH_PARTS.map(([key, label, max]) => {
            const got = worker.parts[key] ?? 0;
            return (
              <span key={key} className={`rounded-full px-2 py-0.5 text-[11px] ${got === max ? 'bg-primary/10 text-primary' : got > 0 ? 'bg-accent/20 text-accent-foreground' : 'bg-muted text-muted-foreground'}`}>
                {key === 'skills' && worker.skills_verified ? 'Verified skills' : label} {got}/{max}
              </span>
            );
          })}
        </div>
        <button
          disabled={added || busy}
          onClick={(e) => { e.preventDefault(); onAdd(); }}
          className="mt-4 rounded-full border border-primary px-4 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:pointer-events-none disabled:border-border disabled:text-muted-foreground"
        >
          {added ? 'Added to candidates' : 'Add to candidates'}
        </button>
      </div>
    </Link>
  );
}