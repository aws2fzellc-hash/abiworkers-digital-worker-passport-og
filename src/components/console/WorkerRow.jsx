import { Link } from 'react-router-dom';
import { User } from 'lucide-react';
import PrivateImage from '@/components/passport/PrivateImage';

export default function WorkerRow({ worker, office }) {
  const percent = worker.completion_percent || 0;
  return (
    <Link to={`/console/worker/${worker.id}`} className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
      <div className="flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
        {worker.profile_picture ? <PrivateImage uri={worker.profile_picture} alt={worker.full_name} className="h-full w-full" /> : <User className="h-5 w-5 text-muted-foreground" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-heading text-lg">{worker.full_name || 'Unnamed applicant'}</p>
        <p className="truncate text-xs text-muted-foreground">{[worker.worker_uid, worker.nationality].filter(Boolean).join(' · ')}</p>
        <div className="mt-2 flex items-center gap-2">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} /></div>
          <span className="text-xs text-muted-foreground">{percent}%</span>
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5 text-[11px]">
        <span className="rounded-full bg-secondary px-2.5 py-1">{office?.status || 'Available'}</span>
        {worker.is_ready && <span className="rounded-full bg-primary px-2.5 py-1 text-primary-foreground">Ready</span>}
        {office?.approved && <span className="rounded-full border border-accent px-2.5 py-1 text-accent-foreground">Approved</span>}
      </div>
    </Link>
  );
}