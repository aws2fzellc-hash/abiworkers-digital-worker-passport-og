import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import Loader from '@/components/Loader';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import ProcessTracker from '@/components/tracker/ProcessTracker';

export default function SellerPortal() {
  const [selected, setSelected] = useState(null);

  const portal = useQuery({
    queryKey: ['agencyPortal', 'me'],
    queryFn: async () => (await base44.functions.invoke('agencyPortal', { action: 'me' })).data,
  });

  const workers = useQuery({
    queryKey: ['sellerWorkers'],
    enabled: portal.data?.portal === true && (portal.data?.role === 'seller' || portal.data?.agency_type === 'Seller' || portal.data?.agency_type === 'Both'),
    queryFn: async () => {
      const res = await base44.functions.invoke('agencyPortal', { action: 'listAssigned' });
      return res.data;
    },
  });

  if (portal.isLoading) return <Loader />;

  const isSeller = portal.data?.role === 'seller' || portal.data?.agency_type === 'Seller' || portal.data?.agency_type === 'Both';
  if (!portal.data?.portal || !isSeller) {
    return (
      <div className="py-16 text-center">
        <p className="font-heading text-2xl">Seller Partner portal not enabled</p>
        <p className="mt-2 text-sm text-muted-foreground">Ask Abiworkers to link your account as a Seller Partner (Tadbeer).</p>
        <Button asChild className="mt-6 rounded-full"><Link to="/">Back home</Link></Button>
      </div>
    );
  }

  const items = workers.data?.items || [];
  const agencyName = portal.data.agency_name || 'Your agency';

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Seller Partner · Tadbeer</p>
      <h1 className="mt-3 font-heading text-4xl font-light sm:text-5xl">Assigned Workers</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        Welcome, <strong>{agencyName}</strong>. Monitor the workers Abiworkers supplied to you. Track visa, medical, EID, insurance, salary, and the 6-month guarantee period.
      </p>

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
              <p className="font-heading text-lg">No workers assigned yet</p>
              <p className="mt-2 text-sm text-muted-foreground">Workers Abiworkers assigns to your agency will appear here.</p>
            </div>
          )}
        </div>
      )}

      {selected && (
        <div className="mt-10">
          <ProcessTracker
            tracker={selected.process_tracker || {}}
            role="seller"
            workerId={selected.id}
            onSaved={() => workers.refetch()}
          />
        </div>
      )}
    </div>
  );
}
