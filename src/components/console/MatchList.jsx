import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import Loader from '@/components/Loader';
import MatchCard from '@/components/console/MatchCard';
import { logCandidateEvent } from '@/lib/candidateHistory';
import useJobCandidates, { JobCandidate } from '@/hooks/useJobCandidates';

export default function MatchList({ jobId, job }) {
  const qc = useQueryClient();
  const [adding, setAdding] = useState('');
  const candidates = useJobCandidates(jobId);
  const added = new Set((candidates.data || []).map((c) => c.worker_id));
  const { data, isLoading } = useQuery({
    queryKey: ['jobMatches', jobId],
    queryFn: async () => (await base44.functions.invoke('matchJobOrder', { job_order_id: jobId })).data,
  });
  const add = async (w) => {
    setAdding(w.id);
    try {
      await JobCandidate.create({ job_order_id: jobId, worker_id: w.id, worker_name: w.full_name, worker_uid: w.worker_uid, match_percent: w.match, status: 'Matched' });
      await logCandidateEvent(job, { id: w.id, name: w.full_name }, '', 'Matched');
      qc.invalidateQueries({ queryKey: ['candidateHistory'] });
      await qc.invalidateQueries({ queryKey: ['jobCandidates', jobId] });
    } finally {
      setAdding('');
    }
  };

  return (
    <section className="mt-10">
      <h2 className="font-heading text-2xl font-light">Matching engine</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Ready workers ranked against this job order. Hired, deployed and unavailable workers, and workers reserved for another job order, are left out.
        {data && ` Best ${data.matches.length} of ${data.considered} considered.`}
      </p>
      {isLoading ? <Loader /> : (
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {data.matches.map((w) => <MatchCard key={w.id} worker={w} added={added.has(w.id)} busy={adding === w.id || candidates.isLoading} onAdd={() => add(w)} />)}
          {data.matches.length === 0 && <p className="py-16 text-center text-sm text-muted-foreground lg:col-span-2">No ready workers to match yet.</p>}
        </div>
      )}
    </section>
  );
}