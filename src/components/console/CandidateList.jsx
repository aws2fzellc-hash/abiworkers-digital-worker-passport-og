import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Loader from '@/components/Loader';
import useJobCandidates, { JobCandidate, CANDIDATE_STATUSES } from '@/hooks/useJobCandidates';

export default function CandidateList({ jobId }) {
  const qc = useQueryClient();
  const { data, isLoading } = useJobCandidates(jobId);
  const refresh = () => qc.invalidateQueries({ queryKey: ['jobCandidates', jobId] });
  const setStatus = async (c, status) => { await JobCandidate.update(c.id, { status }); refresh(); };
  const remove = async (c) => { await JobCandidate.delete(c.id); refresh(); };

  return (
    <section className="mt-10">
      <h2 className="font-heading text-2xl font-light">Candidates</h2>
      <p className="mt-1 text-sm text-muted-foreground">Workers put forward for this job order. Add them from the matches below.</p>
      {isLoading ? <Loader /> : (
        <div className="mt-5 space-y-3">
          {data.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4">
              <Link to={`/console/worker/${c.worker_id}`} className="min-w-0 flex-1">
                <p className="font-heading text-lg">{c.worker_name || 'Unnamed applicant'}</p>
                <p className="text-xs text-muted-foreground">{[c.worker_uid, c.match_percent != null && `${c.match_percent}% match when added`].filter(Boolean).join(' · ')}</p>
              </Link>
              <div className="w-full sm:w-56">
                <Select value={c.status || 'Shortlisted'} onValueChange={(v) => setStatus(c, v)}>
                  <SelectTrigger className="h-11 bg-card"><SelectValue /></SelectTrigger>
                  <SelectContent>{CANDIDATE_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <button aria-label="Remove candidate" onClick={() => remove(c)} className="text-muted-foreground transition-colors hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
          {data.length === 0 && <p className="rounded-2xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">No candidates yet.</p>}
        </div>
      )}
    </section>
  );
}