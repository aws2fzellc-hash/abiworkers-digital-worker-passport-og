import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import Loader from '@/components/Loader';
import SectionForm from '@/components/form/SectionForm';
import { jobFields } from '@/lib/jobOrders';

export default function AgencyJobEdit() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [data, setData] = useState(isNew ? { status: 'Open', quantity: 1 } : null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const existing = useQuery({
    queryKey: ['agencyPortal', 'job', id],
    enabled: !isNew,
    queryFn: async () => (await base44.functions.invoke('agencyPortal', { action: 'get', id })).data,
  });

  useEffect(() => {
    if (existing.data?.job && !data) setData(existing.data.job);
  }, [existing.data, data]);

  // Agency is fixed — no agency picker for portal users
  const fields = jobFields([]).filter((f) => f.key !== 'agency_name');

  if (!isNew && existing.isLoading) return <Loader />;
  if (!data) return <Loader />;

  const save = async () => {
    setError('');
    if (!data.title?.trim()) {
      setError('Title is required');
      return;
    }
    setBusy(true);
    try {
      const payload = Object.fromEntries(fields.map((f) => [f.key, data[f.key]]).filter(([, v]) => v !== undefined));
      payload.title = data.title.trim();
      if (isNew) {
        const res = await base44.functions.invoke('agencyPortal', { action: 'create', ...payload });
        if (res.data?.error) throw new Error(res.data.error);
        qc.invalidateQueries({ queryKey: ['agencyPortal'] });
        navigate(`/agency/jobs/${res.data.job.id}`);
      } else {
        const res = await base44.functions.invoke('agencyPortal', { action: 'update', id, ...payload });
        if (res.data?.error) throw new Error(res.data.error);
        qc.invalidateQueries({ queryKey: ['agencyPortal'] });
        navigate(`/agency/jobs/${id}`);
      }
    } catch (e) {
      setError(e.message || 'Save failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <Link to="/agency" className="text-sm text-muted-foreground hover:text-foreground">← My job orders</Link>
      <p className="mt-4 text-[11px] uppercase tracking-[0.3em] text-accent">Demand partner</p>
      <h1 className="mt-3 font-heading text-4xl font-light sm:text-5xl">{isNew ? 'New job order' : 'Edit job order'}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Your agency is applied automatically. Abiworkers staff will run matching.</p>

      <div className="mt-8 rounded-3xl border border-border bg-card/60 p-6">
        <SectionForm fields={fields} data={data} onChange={(key, val) => setData((d) => ({ ...d, [key]: val }))} />
      </div>
      {error && <p className="mt-4 text-sm text-destructive" role="alert">{error}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button className="h-12 rounded-full px-8" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save job order'}</Button>
        <Button variant="outline" className="h-12 rounded-full px-8" asChild><Link to="/agency">Cancel</Link></Button>
      </div>
    </div>
  );
}
