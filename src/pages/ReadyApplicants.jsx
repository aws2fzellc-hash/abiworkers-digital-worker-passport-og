import { useMemo, useState } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import Loader from '@/components/Loader';
import ReadyCard from '@/components/console/ReadyCard';
import FilterSelect from '@/components/console/FilterSelect';
import { PREFERRED_POSITIONS, LIVING_ARRANGEMENTS } from '@/lib/passportSchema';

const P = base44.entities.WorkerPassport;
const O = base44.entities.WorkerOffice;
const UNVERIFIED = { documents_verified: { $ne: true } };
const TABS = {
  ready: { label: 'Ready applicants', query: { readiness_status: 'READY' } },
  awaiting: { label: 'Awaiting document verification', query: {} },
};

export default function ReadyApplicants() {
  const [tab, setTab] = useState('ready');
  const [filters, setFilters] = useState({});
  const setFilter = (key) => (value) => setFilters((f) => ({ ...f, [key]: value }));
  const query = useMemo(() => {
    const q = { ...TABS[tab].query };
    ['nationality', 'location_type', 'living_arrangement', 'availability_status'].forEach((k) => { if (filters[k]) q[k] = filters[k]; });
    if (filters.position) q.preferred_positions = { $in: [filters.position] };
    return q;
  }, [tab, filters]);

  const counts = useQuery({
    queryKey: ['readyPool', 'counts'],
    queryFn: async () => {
      const [ready, awaiting] = await Promise.all([P.count(TABS.ready.query), O.count(UNVERIFIED)]);
      return { ready, awaiting };
    },
  });
  const nationalities = useQuery({ queryKey: ['readyPool', 'nationalities'], queryFn: async () => (await P.list({ distinct: 'nationality' })).items.filter(Boolean) });
  const pool = useInfiniteQuery({
    queryKey: ['readyPool', 'list', tab, query],
    initialPageParam: undefined,
    queryFn: async ({ pageParam }) => {
      if (tab === 'awaiting') {
        const page = await O.filter(UNVERIFIED, { sort: '-created_date', limit: 20, cursor: pageParam });
        const ids = page.items.map((office) => office.worker_id);
        const workers = ids.length ? (await P.filter({ ...query, id: { $in: ids } }, { sort: '-marketability_score', limit: 20 })).items : [];
        return { ...page, items: workers, offices: page.items };
      }
      const page = await P.filter(query, { sort: '-marketability_score', limit: 20, cursor: pageParam });
      const ids = page.items.map((w) => w.id);
      let offices = ids.length ? await O.filter({ worker_id: { $in: ids } }) : [];

      // Hide Rejected workers from the Ready pool
      offices = offices.filter((o) => o.status !== 'Rejected');
      const allowedIds = new Set(offices.map((o) => o.worker_id));
      page.items = page.items.filter((w) => allowedIds.has(w.id));

      return { ...page, offices };
    },
    getNextPageParam: (p) => (p.has_more ? p.next_cursor : undefined),
  });
  const pages = pool.data?.pages || [];
  const items = pages.flatMap((p) => p.items);
  const officeBy = Object.fromEntries(pages.flatMap((p) => p.offices).map((o) => [o.worker_id, o]));

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Deployment pool</p>
      <h1 className="mt-3 font-heading text-4xl font-light sm:text-5xl">Ready Applicants</h1>
      <p className="mt-3 max-w-xl text-sm text-muted-foreground">A worker is ready when the signed profile is complete and valid, staff have verified the documents, and the automated document check has passed.</p>
      <div className="mt-8 grid grid-cols-2 gap-3">
        {Object.entries(TABS).map(([key, t]) => (
          <button key={key} onClick={() => setTab(key)} className={`rounded-2xl border p-4 text-left transition-colors sm:p-6 ${tab === key ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:border-primary/40'}`}>
            <p className="font-heading text-3xl font-light sm:text-4xl">{counts.data?.[key] ?? '–'}</p>
            <p className="mt-1 text-xs opacity-70">{t.label}</p>
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <FilterSelect label="Availability" options={['Available Now', 'Available From Date', 'Not Available']} value={filters.availability_status} onChange={setFilter('availability_status')} />
        <FilterSelect label="Nationality" options={nationalities.data || []} value={filters.nationality} onChange={setFilter('nationality')} />
        <FilterSelect label="Location" options={['Inside UAE', 'Outside UAE']} value={filters.location_type} onChange={setFilter('location_type')} />
        <FilterSelect label="Preferred work" options={PREFERRED_POSITIONS} value={filters.position} onChange={setFilter('position')} />
        <FilterSelect label="Arrangement" options={LIVING_ARRANGEMENTS} value={filters.living_arrangement} onChange={setFilter('living_arrangement')} />
      </div>
      {pool.isLoading ? <Loader /> : (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {items.map((w) => <ReadyCard key={w.id} worker={w} office={officeBy[w.id]} />)}
          {items.length === 0 && <p className="py-16 text-center text-sm text-muted-foreground lg:col-span-2">No workers match here yet.</p>}
        </div>
      )}
      {pool.hasNextPage && (
        <div className="mt-8 flex justify-center">
          <Button variant="outline" className="rounded-full px-8" disabled={pool.isFetchingNextPage} onClick={() => pool.fetchNextPage()}>Load more</Button>
        </div>
      )}
    </div>
  );
}
