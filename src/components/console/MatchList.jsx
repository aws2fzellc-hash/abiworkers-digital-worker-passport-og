import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import Loader from '@/components/Loader';
import MatchCard from '@/components/console/MatchCard';

export default function MatchList({ jobId }) {
  const { data, isLoading } = useQuery({
    queryKey: ['jobMatches', jobId],
    queryFn: async () => (await base44.functions.invoke('matchJobOrder', { job_order_id: jobId })).data,
  });

  return (
    <section className="mt-10">
      <h2 className="font-heading text-2xl font-light">Matching engine</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Ready workers ranked against this job order. Hired, deployed and unavailable workers are left out.
        {data && ` Best ${data.matches.length} of ${data.considered} considered.`}
      </p>
      {isLoading ? <Loader /> : (
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {data.matches.map((w) => <MatchCard key={w.id} worker={w} />)}
          {data.matches.length === 0 && <p className="py-16 text-center text-sm text-muted-foreground lg:col-span-2">No ready workers to match yet.</p>}
        </div>
      )}
    </section>
  );
}