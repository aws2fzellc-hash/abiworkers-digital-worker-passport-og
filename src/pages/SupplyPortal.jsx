import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import Loader from '@/components/Loader';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const CLOSED = ['Rejected', 'Back Out', 'Cancelled', 'Resigned'];

export default function SupplyPortal() {
  const [showClosed, setShowClosed] = useState(false);

  const portal = useQuery({
    queryKey: ['agencyPortal', 'me'],
    queryFn: async () => (await base44.functions.invoke('agencyPortal', { action: 'me' })).data,
  });

  const workers = useQuery({
    queryKey: ['supplyWorkers', showClosed],
    enabled: portal.data?.portal === true && (portal.data?.role === 'supply' || portal.data?.agency_type === 'Supply' || portal.data?.agency_type === 'Both'),
    queryFn: async () => {
      const res = await base44.functions.invoke('agencyPortal', { action: 'listReferred', closed: showClosed });
      return res.data;
    },
  });

  if (portal.isLoading) return <Loader />;

  if (!portal.data?.portal || !['supply', 'both'].includes((portal.data.role || '').toLowerCase()) && portal.data.agency_type !== 'Supply' && portal.data.agency_type !== 'Both') {
    return (
      <div className="py-16 text-center">
        <p className="font-heading text-2xl">Supply portal not enabled</p>
        <p className="mt-2 text-sm text-muted-foreground">Ask Abiworkers to link your account as a Supply partner.</p>
        <Button asChild className="mt-6 rounded-full"><Link to="/">Back home</Link></Button>
      </div>
    );
  }

  const items = workers.data?.items || [];
  const agencyName = portal.data.agency_name || 'Your agency';

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Supply partner</p>
      <h1 className="mt-3 font-heading text-4xl font-light sm:text-5xl">Referred Workers</h1>
      <p className="mt-3 max-w-xl text-sm text-muted-foreground">
        Workers referred by <strong>{agencyName}</strong>. Toggle to see closed (Rejected / Back Out / Cancelled / Resigned).
      </p>

      <div className="mt-6 flex gap-2">
        <Button variant={!showClosed ? 'default' : 'outline'} className="rounded-full" onClick={() => setShowClosed(false)}>Active</Button>
        <Button variant={showClosed ? 'default' : 'outline'} className="rounded-full" onClick={() => setShowClosed(true)}>Closed</Button>
      </div>

      {workers.isLoading ? <Loader /> : (
        <div className="mt-6 grid gap-3 lg:grid-cols-2">
          {items.map((w) => (
            <div key={w.id} className="rounded-2xl border border-border bg-card p-5">
              <p className="font-heading text-lg">{(w.full_name || 'Unnamed').toUpperCase()}</p>
              <p className="text-xs text-muted-foreground">{[w.worker_uid, w.nationality, w.status].filter(Boolean).join(' · ')}</p>
              <p className="mt-2 text-sm">{w.is_ready ? 'Ready' : 'In progress'} · {w.completion_percent || 0}%</p>
            </div>
          ))}
          {items.length === 0 && <p className="py-16 text-center text-sm text-muted-foreground lg:col-span-2">No workers in this view.</p>}
        </div>
      )}
    </div>
  );
}
