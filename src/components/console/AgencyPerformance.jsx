import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import AgencyMetrics from '@/components/console/AgencyMetrics';
import useAgencyMetrics from '@/hooks/useAgencyMetrics';

export default function AgencyPerformance() {
  const { data = [], isLoading } = useQuery({ queryKey: ['agencies'], queryFn: async () => (await base44.entities.Agency.filter({}, { sort: '-created_date', limit: 100 })).items });
  const metrics = useAgencyMetrics();
  return (
    <section className="mt-10">
      <h2 className="font-heading text-2xl font-light">Agency performance</h2>
      <div className="mt-4 space-y-3">
        {data.map((a) => (
          <div key={a.id} className="rounded-2xl border border-border bg-card p-5">
            <p className="font-heading text-lg">{a.name}</p>
            <AgencyMetrics agency={a} metrics={metrics.data} />
          </div>
        ))}
        {!isLoading && data.length === 0 && <p className="text-sm text-muted-foreground">No agencies yet.</p>}
      </div>
    </section>
  );
}