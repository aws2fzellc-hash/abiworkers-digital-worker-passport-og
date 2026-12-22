import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import Loader from '@/components/Loader';
import SectionForm from '@/components/form/SectionForm';
import { jobFields } from '@/lib/jobOrders';

const J = base44.entities.JobOrder;

export default function JobOrderEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [data, setData] = useState(id ? null : { status: 'Open', quantity: 1 });
  const [busy, setBusy] = useState(false);
  const job = useQuery({ queryKey: ['jobOrder', id], enabled: !!id, queryFn: () => J.get(id) });
  const agencies = useQuery({
    queryKey: ['agencies'],
    queryFn: async () => (await base44.entities.Agency.filter({}, { sort: '-created_date', limit: 100 })).items,
  });

  useEffect(() => { if (job.data && !data) setData(job.data); }, [job.data, data]);
  if (!data || agencies.isLoading) return <Loader />;

  // Job orders are for agencies that need workers (Demand or Both)
  const demandAgencies = (agencies.data || []).filter((a) => (a.agency_type || 'Demand') !== 'Supply');
  const fields = jobFields(demandAgencies.map((a) => a.name));
  const refresh = () => ['jobOrders', 'jobOrder', 'jobMatches', 'jobCounts'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const save = async () => {
    setBusy(true);
    try {
      const values = Object.fromEntries(fields.map((f) => [f.key, data[f.key]]).filter(([, v]) => v !== undefined));
      values.agency_id = demandAgencies.find((a) => a.name === data.agency_name)?.id || '';
      const saved = id ? await J.update(id, values) : await J.create(values);
      refresh();
      navigate(`/console/jobs/${saved.id}`);
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    setBusy(true);
    try {
      await base44.entities.JobCandidate.deleteMany({ job_order_id: id });
      await J.delete(id);
      refresh();
      navigate('/console/jobs');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Job order</p>
      <h1 className="mt-3 font-heading text-4xl font-light sm:text-5xl">{id ? 'Edit job order' : 'New job order'}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Partner agency list shows Demand agencies (who need workers), not Supply-only partners.</p>
      <div className="mt-8 rounded-3xl border border-border bg-card/60 p-6">
        <SectionForm fields={fields} data={data} onChange={(key, val) => setData((d) => ({ ...d, [key]: val }))} />
      </div>
      {demandAgencies.length === 0 && <p className="mt-4 text-sm text-muted-foreground">No demand partner agencies yet. Add a Demand or Both agency under Partner Agencies.</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button className="h-12 rounded-full px-8" disabled={busy || !data.title?.trim()} onClick={save}>Save job order</Button>
        <Button variant="outline" className="h-12 rounded-full px-8" onClick={() => navigate(-1)}>Cancel</Button>
        {id && <Button variant="ghost" className="h-12 rounded-full px-6 text-destructive" disabled={busy} onClick={remove}>Delete</Button>}
      </div>
    </div>
  );
}
