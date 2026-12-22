import { useMemo, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Loader from '@/components/Loader';
import WorkerRow from '@/components/console/WorkerRow';
import FilterSelect from '@/components/console/FilterSelect';

const P = base44.entities.WorkerPassport;
const O = base44.entities.WorkerOffice;
const CLOSED = ['Rejected', 'Back Out', 'Cancelled', 'Resigned'];
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default function CancelledApplicants() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const workers = useInfiniteQuery({
    queryKey: ['cancelledWorkers', search, statusFilter],
    initialPageParam: undefined,
    queryFn: async ({ pageParam }) => {
      const query = {};
      if (search.trim()) query.name_search = { $regex: escapeRegex(search.trim().toLowerCase()) };

      const page = await P.filter(query, { sort: '-created_date', limit: 30, cursor: pageParam });
      const ids = page.items.map((w) => w.id);
      let offices = ids.length ? await O.filter({ worker_id: { $in: ids } }) : [];

      // Keep only closed statuses
      offices = offices.filter((o) => CLOSED.includes(o.status));
      if (statusFilter) offices = offices.filter((o) => o.status === statusFilter);

      const allowedIds = new Set(offices.map((o) => o.worker_id));
      page.items = page.items.filter((w) => allowedIds.has(w.id));

      return { ...page, offices };
    },
    getNextPageParam: (p) => (p.has_more ? p.next_cursor : undefined),
  });

  const pages = workers.data?.pages || [];
  const items = pages.flatMap((p) => p.items);
  const officeBy = Object.fromEntries(pages.flatMap((p) => p.offices).map((o) => [o.worker_id, o]));

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Closed pool</p>
      <h1 className="mt-3 font-heading text-4xl font-light sm:text-5xl">Cancelled Applicants</h1>
      <p className="mt-3 max-w-xl text-sm text-muted-foreground">
        Workers marked as Rejected, Back Out, Cancelled, or Resigned. Visible to admins only.
      </p>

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
        <div className="w-full sm:w-48">
          <FilterSelect label="Status" options={CLOSED} value={statusFilter} onChange={setStatusFilter} />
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
              No cancelled or closed applicants found.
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
