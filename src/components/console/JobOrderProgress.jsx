import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import useJobCandidates from '@/hooks/useJobCandidates';

const HIRED_STATUSES = new Set(['Offer Accepted']);
const OFFER_STATUSES = new Set(['Offer Made', 'Offer Accepted']);
const INTERVIEW_STATUSES = new Set(['Interview Requested', 'Interview Scheduled', 'Selected']);
const SHORTLIST_STATUSES = new Set(['Shortlisted', 'Submitted to Agency', 'Reserved', ...INTERVIEW_STATUSES, ...OFFER_STATUSES]);

function countBy(candidates, predicate) {
  return candidates.reduce((n, c) => (predicate(c.status || 'Matched') ? n + 1 : n), 0);
}

export default function JobOrderProgress({ jobId, job }) {
  const qc = useQueryClient();
  const { data: candidates = [], isLoading } = useJobCandidates(jobId);
  const [busy, setBusy] = useState(false);

  const stats = useMemo(() => {
    const needed = Number(job?.quantity) || 0;
    const total = candidates.length;
    const hired = countBy(candidates, (s) => HIRED_STATUSES.has(s));
    const offerMade = countBy(candidates, (s) => s === 'Offer Made');
    const interview = countBy(candidates, (s) => INTERVIEW_STATUSES.has(s));
    const shortlisted = countBy(candidates, (s) => SHORTLIST_STATUSES.has(s));
    const remaining = Math.max(needed - hired, 0);
    const pct = needed > 0 ? Math.min(100, Math.round((hired / needed) * 100)) : 0;
    const canFill = needed > 0 && hired >= needed && job?.status !== 'Filled' && job?.status !== 'Cancelled';
    return { needed, total, hired, offerMade, interview, shortlisted, remaining, pct, canFill };
  }, [candidates, job]);

  const markFilled = async () => {
    if (!job?.id) return;
    setBusy(true);
    try {
      await base44.entities.JobOrder.update(job.id, { status: 'Filled' });
      qc.invalidateQueries({ queryKey: ['jobOrder', jobId] });
      qc.invalidateQueries({ queryKey: ['jobOrders'] });
    } finally {
      setBusy(false);
    }
  };

  if (isLoading) return null;

  const tiles = [
    ['Needed', stats.needed || '—'],
    ['Candidates', stats.total],
    ['Shortlisted+', stats.shortlisted],
    ['Interview', stats.interview],
    ['Offer made', stats.offerMade],
    ['Hired', stats.hired],
    ['Remaining', stats.needed ? stats.remaining : '—'],
  ];

  return (
    <section className="mt-8 rounded-3xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-accent">Fulfillment progress</p>
          <p className="mt-2 font-heading text-2xl font-light">
            Hired {stats.hired}{stats.needed ? ` / ${stats.needed}` : ''}
          </p>
          {stats.needed > 0 && (
            <p className="mt-1 text-sm text-muted-foreground">
              {stats.remaining === 0 ? 'Quantity met — you can mark this order as Filled.' : `${stats.remaining} still needed`}
            </p>
          )}
        </div>
        {stats.canFill && (
          <Button className="rounded-full px-6" disabled={busy} onClick={markFilled}>
            {busy ? 'Saving…' : 'Mark as Filled'}
          </Button>
        )}
        {job?.status === 'Filled' && (
          <span className="rounded-full bg-secondary px-3 py-1.5 text-xs text-secondary-foreground">Filled</span>
        )}
      </div>

      {stats.needed > 0 && (
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${stats.pct}%` }} />
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {tiles.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-border/60 bg-background/50 px-3 py-3">
            <p className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">{label}</p>
            <p className="mt-1 font-heading text-xl font-light">{value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
