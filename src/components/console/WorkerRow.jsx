import { Link } from 'react-router-dom';
import { User } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import PrivateImage from '@/components/passport/PrivateImage';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { saveWorker } from '@/lib/workerApi';
import { STATUSES } from '@/lib/passportSchema';
import { base44 } from '@/api/base44Client';
import { canMoveTo, nextOptions } from '@/lib/statusRules';
import useMe from '@/hooks/useMe';

export default function WorkerRow({ worker, office }) {
  const qc = useQueryClient();
  const { data: me } = useMe();
  const isAdmin = me?.role === 'admin' && me?.staff_type === 'admin';
  const percent = worker.completion_percent || 0;
  const currentStatus = office?.status || 'Available';
  const displayName = (worker.full_name || 'Unnamed applicant').toUpperCase();
  const options = nextOptions(currentStatus, isAdmin) || STATUSES;

  const updateStatus = async (status) => {
    if (status === currentStatus) return;
    if (!canMoveTo(currentStatus, status, isAdmin)) {
      alert(`Cannot move from ${currentStatus} to ${status}. Allowed: ${(nextOptions(currentStatus) || []).join(', ') || 'none'}`);
      return;
    }
    try {
      await saveWorker({
        action: 'office',
        worker_id: worker.id,
        patch: { status },
      });
      qc.invalidateQueries({ queryKey: ['workers'] });
      qc.invalidateQueries({ queryKey: ['workerCounts'] });
      qc.invalidateQueries({ queryKey: ['readyPool'] });
      qc.invalidateQueries({ queryKey: ['office'] });
      if (['Under Review', 'Rejected', 'Selected', 'Hired', 'Deployed'].includes(status)) {
        base44.functions.invoke('notifyStatusChange', {
          worker_id: worker.id,
          from_status: currentStatus,
          to_status: status,
        }).catch(() => {});
      }
    } catch (err) {
      console.error('Failed to update status', err);
      alert('Failed to update status');
    }
  };

  return (
    <div className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
      <Link to={`/console/worker/${worker.id}`} className="flex h-16 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
        {worker.profile_picture ? (
          <PrivateImage uri={worker.profile_picture} alt={displayName} className="h-full w-full" />
        ) : (
          <User className="h-5 w-5 text-muted-foreground" />
        )}
      </Link>

      <Link to={`/console/worker/${worker.id}`} className="min-w-0 flex-1">
        <p className="truncate font-heading text-lg">{displayName}</p>
        <p className="truncate text-xs text-muted-foreground">
          {[worker.worker_uid, worker.nationality].filter(Boolean).join(' · ')}
        </p>
        <div className="mt-2 flex items-center gap-2">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
          </div>
          <span className="text-xs text-muted-foreground">{percent}%</span>
        </div>
      </Link>

      <div className="flex shrink-0 flex-col items-end gap-1.5 text-[11px]">
        <div onClick={(e) => e.stopPropagation()} className="w-36">
          <Select value={currentStatus} onValueChange={updateStatus}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {options.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {worker.is_ready && (
          <span className="rounded-full bg-primary px-2.5 py-1 text-primary-foreground">Ready</span>
        )}
        {office?.approved && (
          <span className="rounded-full border border-accent px-2.5 py-1 text-accent-foreground">Approved</span>
        )}
      </div>
    </div>
  );
}
