import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import Loader from '@/components/Loader';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import ProcessTracker from '@/components/tracker/ProcessTracker';

const CLOSED = ['Rejected', 'Back Out', 'Cancelled', 'Resigned'];

export default function SupplyPortal() {
  const [showClosed, setShowClosed] = useState(false);
  const [selected, setSelected] = useState(null);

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
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        Welcome, <strong>{agencyName}</strong>. Here you can see the workers you referred and update the steps you handle (medical, TESDA, PDOS, OEC, ticket). Closed workers are under the Closed tab.
      </p>

      <div className="mt-6 flex gap-2">
        <Button variant={!showClosed ? 'default' : 'outline'} className="rounded-full" onClick={() => { setShowClosed(false); setSelected(null); }}>Active</Button>
        <Button variant={showClosed ? 'default' : 'outline'} className="rounded-full" onClick={() => { setShowClosed(true); setSelected(null); }}>Closed</Button>
      </div>

      {workers.isLoading ? <Loader /> : (
        <div className="mt-6 grid gap-3 lg:grid-cols-2">
          {items.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setSelected(w)}
              className={`rounded-2xl border p-5 text-left transition-colors ${selected?.id === w.id ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-primary/40'}`}
            >
              <p className="font-heading text-lg">{(w.full_name || 'Unnamed').toUpperCase()}</p>
              <p className="text-xs text-muted-foreground">{[w.worker_uid, w.nationality, w.status].filter(Boolean).join(' · ')}</p>
              <p className="mt-2 text-sm">{w.is_ready ? 'Ready' : 'In progress'} · {w.completion_percent || 0}%</p>
            </button>
          ))}
          {items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center lg:col-span-2">
              <p className="font-heading text-lg">No workers here yet</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {showClosed
                  ? 'No closed applications at the moment.'
                  : 'Workers you refer will appear here. You can then update their process steps.'}
              </p>
            </div>
          )}
        </div>
      )}

      {selected && (
        <div className="mt-10">
          <ProcessTracker
            tracker={selected.process_tracker || {}}
            role="supplier"
            workerId={selected.id}
            onSaved={() => workers.refetch()}
          />
        </div>
      )}
    </div>
  );
}
