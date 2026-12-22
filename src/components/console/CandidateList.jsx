import { useState } from 'react';
import { Link } from 'react-router-dom';
import { addDays, format } from 'date-fns';
import ReservationExpiry from '@/components/console/ReservationExpiry';
import ReservationReason from '@/components/console/ReservationReason';
import ReserveForm from '@/components/console/ReserveForm';
import { base44 } from '@/api/base44Client';
import { useQueryClient } from '@tanstack/react-query';
import { FileText, Trash2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Loader from '@/components/Loader';
import { logCandidateEvent } from '@/lib/candidateHistory';
import CandidateStageForm from '@/components/console/CandidateStageForm';
import { stageSummary } from '@/lib/candidateStage';
import { saveWorker } from '@/lib/workerApi';
import useJobCandidates, { JobCandidate, CANDIDATE_STATUSES } from '@/hooks/useJobCandidates';

const notify = (payload) => base44.functions.invoke('notifyStatusChange', payload).catch(() => {});

export default function CandidateList({ jobId, job }) {
  const qc = useQueryClient();
  const { data, isLoading } = useJobCandidates(jobId);
  const refresh = () => qc.invalidateQueries({ queryKey: ['jobCandidates', jobId] });
  const [error, setError] = useState('');
  const [pending, setPending] = useState(null);
  const [open, setOpen] = useState(null);

  const saveStage = async (c, details) => {
    await JobCandidate.update(c.id, details);
    refresh();
    setOpen(null);
    await log(c, c.status || 'Matched', 'Details updated', { note: stageSummary({ ...c, ...details }).join(' · ') || 'Interview and offer details cleared' });
  };

  const setStatus = async (c, status, reason = '') => {
    setError('');
    setPending(null);
    const data = { status, reserved_by: '', reserved_date: '', reserved_until: '', reserved_reason: '' };
    if (status === 'Reserved') {
      const other = (await JobCandidate.filter({ worker_id: c.worker_id, status: 'Reserved', reserved_until: { $gte: format(new Date(), 'yyyy-MM-dd') }, job_order_id: { $ne: jobId } }, { limit: 1 })).items[0];
      if (other) {
        const otherJob = await base44.entities.JobOrder.get(other.job_order_id);
        return setError(`${c.worker_name || 'This worker'} is already reserved for "${otherJob.title}". Release that reservation first.`);
      }
      const me = await base44.auth.me();
      data.reserved_by = me.full_name || me.email;
      data.reserved_date = new Date().toISOString();
      data.reserved_until = format(addDays(new Date(), 7), 'yyyy-MM-dd');
      data.reserved_reason = reason;
    }
    await JobCandidate.update(c.id, data);
    if (status === 'Interview Scheduled' || status === 'Offer Made') setOpen(c.id);
    refresh();
    qc.invalidateQueries({ queryKey: ['jobMatches'] });
    await log(c, c.status || 'Matched', status, status === 'Reserved' ? { expiry_to: data.reserved_until } : undefined);
    if (status === 'Offer Accepted') await hire(c);
    if (['Interview Requested', 'Interview Scheduled', 'Offer Made', 'Offer Accepted', 'Offer Declined', 'Rejected', 'Selected'].includes(status)) {
      notify({
        worker_id: c.worker_id,
        from_status: c.status || 'Matched',
        to_status: status,
        job_title: job?.title,
        offer_salary: c.offer_salary || job?.salary_offered,
      });
    }
  };

  const hire = async (c) => {
    const office = (await base44.entities.WorkerOffice.filter({ worker_id: c.worker_id }))[0];
    if (['Hired', 'Deployed'].includes(office?.status)) return;
    await saveWorker({ action: 'office', worker_id: c.worker_id, patch: { status: 'Hired' } });
    ['office', 'workers', 'passport', 'workerCounts', 'history', 'readyPool', 'jobMatches'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
    notify({ worker_id: c.worker_id, to_status: 'Hired', job_title: job?.title });
  };

  const setUntil = async (c, reserved_until) => {
    await JobCandidate.update(c.id, { reserved_until });
    refresh();
    qc.invalidateQueries({ queryKey: ['jobMatches'] });
    await log(c, 'Reserved', 'Expiry changed', { expiry_from: c.reserved_until, expiry_to: reserved_until });
  };

  const setReason = async (c, reserved_reason) => {
    await JobCandidate.update(c.id, { reserved_reason });
    refresh();
  };

  const log = async (c, from, to, extra) => {
    await logCandidateEvent(job, { id: c.worker_id, name: c.worker_name }, from, to, extra);
    qc.invalidateQueries({ queryKey: ['candidateHistory'] });
  };

  const remove = async (c) => {
    await JobCandidate.delete(c.id);
    refresh();
    await log(c, c.status || 'Matched', 'Removed');
  };

  const showOfferLetter = (status) => ['Offer Made', 'Offer Accepted', 'Offer Declined'].includes(status);

  return (
    <section className="mt-10">
      <h2 className="font-heading text-2xl font-light">Candidates</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Workers put forward for this job order. Use status for pipeline steps; open Interview &amp; offer details to schedule and record feedback; generate an offer letter when status is Offer Made.
      </p>
      {error && <p className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
      {isLoading ? <Loader /> : (
        <div className="mt-5 space-y-3">
          {data.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4">
              <Link to={`/console/worker/${c.worker_id}`} className="min-w-0 flex-1">
                <p className="font-heading text-lg">{(c.worker_name || 'Unnamed applicant').toUpperCase()}</p>
                <p className="text-xs text-muted-foreground">{[c.worker_uid, c.match_percent != null && `${c.match_percent}% match when added`].filter(Boolean).join(' · ')}</p>
                {c.status === 'Reserved' && c.reserved_date && (
                  <p className="mt-1 text-xs font-medium text-primary">Reserved by {c.reserved_by} on {format(new Date(c.reserved_date), 'dd/MM/yyyy')}</p>
                )}
                {stageSummary(c).map((s) => <p key={s} className="mt-1 text-xs text-muted-foreground">{s}</p>)}
              </Link>
              <div className="w-full sm:w-56">
                <Select value={c.status || 'Matched'} onValueChange={(v) => (v === 'Reserved' ? setPending(c.id) : setStatus(c, v))}>
                  <SelectTrigger className="h-11 bg-card"><SelectValue /></SelectTrigger>
                  <SelectContent>{CANDIDATE_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
                {pending === c.id && <ReserveForm onReserve={(reason) => setStatus(c, 'Reserved', reason)} onCancel={() => setPending(null)} />}
                {c.status === 'Reserved' && <ReservationExpiry candidate={c} onChange={(v) => setUntil(c, v)} />}
                {c.status === 'Reserved' && <ReservationReason candidate={c} onChange={(v) => setReason(c, v)} />}
                <button type="button" onClick={() => setOpen(open === c.id ? null : c.id)} className="mt-2 block text-xs font-medium text-primary underline-offset-4 hover:underline">
                  {open === c.id ? 'Hide interview & offer form' : 'Interview schedule & feedback · Offer terms'}
                </button>
                {showOfferLetter(c.status) && (
                  <Link to={`/console/offer/${c.id}`} className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline">
                    <FileText className="h-3.5 w-3.5" /> Offer letter (PDF)
                  </Link>
                )}
              </div>
              <button aria-label="Remove candidate" onClick={() => remove(c)} className="text-muted-foreground transition-colors hover:text-destructive">
                <Trash2 className="h-4 w-4" />
              </button>
              {open === c.id && <CandidateStageForm candidate={c} onSave={(details) => saveStage(c, details)} onCancel={() => setOpen(null)} />}
            </div>
          ))}
          {data.length === 0 && <p className="rounded-2xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">No candidates yet.</p>}
        </div>
      )}
    </section>
  );
}
