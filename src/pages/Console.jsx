import { useMemo, useState } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Loader from '@/components/Loader';
import WorkerRow from '@/components/console/WorkerRow';
import FilterSelect from '@/components/console/FilterSelect';
import { STATUSES } from '@/lib/passportSchema';

const P = base44.entities.WorkerPassport;
const O = base44.entities.WorkerOffice;
const TABS = [['all', 'All workers'], ['ready', 'Ready applicants'], ['incomplete', 'In progress']];
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default function Console() {
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const query = useMemo(() => {
    const q = {};
    if (tab === 'ready') q.is_ready = true;
    if (tab === 'incomplete') q.is_ready = false;
    if (search.trim()) q.name_search = { $regex: escapeRegex(search.trim().toLowerCase()) };
    return q;
  }, [tab, search]);

  const counts = useQuery({
    queryKey: ['workerCounts'],
    queryFn: async () => {
      const [all, ready] = await Promise.all([P.count(), P.count({ is_ready: true })]);
      return { all, ready, incomplete: all - ready };
    },
  });

  const workers = useInfiniteQuery({
    queryKey: ['workers', query, statusFilter],
    initialPageParam: undefined,
    queryFn: async ({ pageParam }) => {
      const page = await P.filter(query, { sort: '-created_date', limit: 24, cursor: pageParam });
      const ids = page.items.map((w) => w.id);
      let offices = ids.length ? await O.filter({ worker_id: { $in: ids } }) : [];

      // Filter by status on the client side (because status lives on WorkerOffice)
      if (statusFilter) {
        offices = offices.filter((o) => o.status === statusFilter);
        const allowedIds = new Set(offices.map((o) => o.worker_id));
        page.items = page.items.filter((w) => allowedIds.has(w.id));
      }

      return { ...page, offices };
    },
    getNextPageParam: (p) => (p.has_more ? p.next_cursor : undefined),
  });

  const pages = workers.data?.pages || [];
  const items = pages.flatMap((p) => p.items);
  const officeBy = Object.fromEntries(pages.flatMap((p) => p.offices).map((o) => [o.worker_id, o]));

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Talent pool</p>
      <h1 className="mt-3 font-heading text-4xl font-light sm:text-5xl">Workers</h1>

      <div className="mt-8 grid grid-cols-3 gap-3">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`rounded-2xl border p-4 text-left transition-colors sm:p-6 ${
              tab === key ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:border-primary/40'
            }`}
          >
            <p className="font-heading text-3xl font-light sm:text-4xl">{counts.data?.[key] ?? '–'}</p>
            <p className="mt-1 text-xs opacity-70">{label}</p>
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name"
            className="h-12 rounded-full bg-card pl-11 text-base"
          />
        </div>

        {/* Status Filter */}
        <div className="w-full sm:w-48">
          <FilterSelect
            label="Status"
            options={STATUSES}
            value={statusFilter}
            onChange={setStatusFilter}
          />
        </div>
      </div>

      {workers.isLoading ? (
        <Loader />
      ) : (
        <div className="mt-6 grid gap-3 lg:grid-cols-2">
          {items.map((w) => (
            <WorkerRow key={w.id} worker={w} office={officeBy[w.id]} />
          ))}
          {items.length === 0 && (
            <p className="py-16 text-center text-sm text-muted-foreground lg:col-span-2">
              No workers here yet. Applicants appear as soon as they register.
            </p>
          )}
        </div>
      )}

      {workers.hasNextPage && (
        <div className="mt-8 flex justify-center">
          <Button
            variant="outline"
            className="rounded-full px-8"
            disabled={workers.isFetchingNextPage}
            onClick={() => workers.fetchNextPage()}
          >
            Load more
          </Button>
        </div>
      )}
    </div>
  );
}
