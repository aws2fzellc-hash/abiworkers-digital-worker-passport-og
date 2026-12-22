import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/passportSchema';
import ApplicantOfferLetter from '@/components/passport/ApplicantOfferLetter';
import { useMyPassport } from '@/hooks/usePassport';
import useMe from '@/hooks/useMe';

export default function ApplicantOffers() {
  const qc = useQueryClient();
  const { data: me } = useMe();
  const { data: passport } = useMyPassport(me);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');
  const [showLetter, setShowLetter] = useState(null);

  const offers = useQuery({
    queryKey: ['myOffers'],
    queryFn: async () => (await base44.functions.invoke('myOffers', {})).data.offers || [],
  });

  const respond = async (id, status) => {
    setError('');
    setBusy(id + status);
    try {
      await base44.functions.invoke('myOffers', { action: 'respond', candidate_id: id, status });
      qc.invalidateQueries({ queryKey: ['myOffers'] });
      qc.invalidateQueries({ queryKey: ['office'] });
    } catch (err) {
      setError(err?.message || 'Could not update offer');
    } finally {
      setBusy(null);
    }
  };

  const items = offers.data || [];
  const open = items.filter((o) => o.status === 'Offer Made');
  const past = items.filter((o) => o.status !== 'Offer Made');

  if (offers.isLoading) return null;
  if (items.length === 0) return null;

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-heading text-2xl font-light">Your offers</h2>
        <p className="mt-1 text-sm text-muted-foreground">Job offers from Abiworkers. Accept or decline open offers below.</p>
      </div>

      {error && <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}

      {open.map((o) => (
        <div key={o.id} className="rounded-3xl border border-primary/40 bg-card p-6">
          <p className="text-[11px] uppercase tracking-[0.2em] text-accent">{o.agency_name || 'Abiworkers'}</p>
          <p className="mt-2 font-heading text-xl">{o.job_title}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {[o.position, (o.offer_salary || o.salary_offered) && `AED ${Number(o.offer_salary || o.salary_offered).toLocaleString('en')}/month`, o.offer_date && `Offered ${formatDate(o.offer_date)}`].filter(Boolean).join(' · ')}
          </p>
          {o.offer_notes && <p className="mt-3 text-sm">{o.offer_notes}</p>}
          <div className="mt-5 flex flex-wrap gap-3">
            <Button className="rounded-full px-6" disabled={!!busy} onClick={() => respond(o.id, 'Offer Accepted')}>
              {busy === o.id + 'Offer Accepted' ? 'Saving…' : 'Accept offer'}
            </Button>
            <Button variant="outline" className="rounded-full px-6" disabled={!!busy} onClick={() => respond(o.id, 'Offer Declined')}>
              {busy === o.id + 'Offer Declined' ? 'Saving…' : 'Decline'}
            </Button>
            <Button variant="ghost" className="rounded-full px-4" onClick={() => setShowLetter(showLetter === o.id ? null : o.id)}>
              {showLetter === o.id ? 'Hide offer letter' : 'View offer letter'}
            </Button>
          </div>
          {showLetter === o.id && (
            <ApplicantOfferLetter
              offer={o}
              workerName={passport?.full_name}
              workerUid={passport?.worker_uid}
              nationality={passport?.nationality}
            />
          )}
        </div>
      ))}

      {past.length > 0 && (
        <div className="space-y-2">
          {past.map((o) => (
            <div key={o.id} className="rounded-2xl border border-border bg-card/60 px-5 py-4 text-sm">
              <span className="font-medium">{o.job_title}</span>
              <span className="text-muted-foreground"> · {o.status}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
