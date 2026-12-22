import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import Loader from '@/components/Loader';
import FilterSelect from '@/components/console/FilterSelect';
import { JOB_STATUSES, JOB_STATUS_CLASS } from '@/lib/jobOrders';
import { formatDate } from '@/lib/passportSchema';

export default function AgencyPortal() {
  const [status, setStatus] = useState('');

  const portal = useQuery({
    queryKey: ['agencyPortal', 'me'],
    queryFn: async () => (await base44.functions.invoke('agencyPortal', { action: 'me' })).data,
  });

  const jobs = useQuery({
    queryKey: ['agencyPortal', 'jobs', status],
    enabled: portal.data?.portal === true && portal.data?.role === 'demand',
    queryFn: async () => {
      const res = await base44.functions.invoke('agencyPortal', { action: 'list', status: status || undefined });
      return res.data;
    },
  });

  if (portal.isLoading) return <Loader />;

  if (!portal.data?.portal || portal.data.role !== 'demand') {
    return (
      <div className="py-16 text-center">
        <p className="font-heading text-2xl">Agency portal not enabled</p>
        <p className="mt-2 text-sm text-muted-foreground">Ask Abiworkers to link your account to a Demand partner agency.</p>
        <Button asChild className="mt-6 rounded-full"><Link to="/">Back home</Link></Button>
      </div>
    );
  }

  const items = jobs.data?.items || [];
  const agencyName = portal.data.agency_name || 'Your agency';

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Demand partner</p>
      <h1 className="mt-3 font-heading text-4xl font-light sm:text-5xl">Job Orders</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        Welcome, <strong>{agencyName}</strong>. Post job orders here. Abiworkers staff will match ready workers to your requests and keep you updated.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="w-full sm:w-56">
          <FilterSelect label="Status" options={JOB_STATUSES} value={status} onChange={setStatus} />
        </div>
        <Button asChild className="h-12 rounded-full px-6">
          <Link to="/agency/jobs/new"><Plus className="h-4 w-4" /> New job order</Link>
        </Button>
      </div>

      {jobs.isLoading ? <Loader /> : (
        <div className="mt-6 space-y-3">
          {items.map((j) => (
            <Link
              key={j.id}
              to={`/agency/jobs/${j.id}`}
              className="block rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-heading text-lg">{j.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {[j.position, j.quantity && `${j.quantity} needed`, j.salary_offered && `AED ${Number(j.salary_offered).toLocaleString('en')}`].filter(Boolean).join(' · ')}
                  </p>
                  {j.needed_by && <p className="mt-1 text-xs text-muted-foreground">Needed by {formatDate(j.needed_by)}</p>}
                </div>
                <span className={`rounded-full px-3 py-1 text-xs ${JOB_STATUS_CLASS[j.status] || 'bg-muted'}`}>{j.status || 'Open'}</span>
              </div>
            </Link>
          ))}
          {items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
              <p className="font-heading text-lg">No job orders yet</p>
              <p className="mt-2 text-sm text-muted-foreground">Create your first job order so Abiworkers can start matching workers for you.</p>
              <Button asChild className="mt-4 rounded-full">
                <Link to="/agency/jobs/new">Create job order</Link>
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
