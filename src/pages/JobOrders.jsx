import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import Loader from '@/components/Loader';
import FilterSelect from '@/components/console/FilterSelect';
import JobOrderRow from '@/components/console/JobOrderRow';
import { JOB_STATUSES } from '@/lib/jobOrders';

export default function JobOrders() {
  const [status, setStatus] = useState('');
  const jobs = useInfiniteQuery({
    queryKey: ['jobOrders', status],
    initialPageParam: undefined,
    queryFn: ({ pageParam }) => base44.entities.JobOrder.filter(status ? { status } : {}, { sort: '-created_date', limit: 30, cursor: pageParam }),
    getNextPageParam: (p) => (p.has_more ? p.next_cursor : undefined),
  });
  const items = (jobs.data?.pages || []).flatMap((p) => p.items);

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Demand</p>
      <h1 className="mt-3 font-heading text-4xl font-light sm:text-5xl">Job Orders</h1>
      <p className="mt-3 max-w-xl text-sm text-muted-foreground">Requests from partner agencies. Open one to see the best matching ready workers.</p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="w-full sm:w-56"><FilterSelect label="Status" options={JOB_STATUSES} value={status} onChange={setStatus} /></div>
        <Button asChild className="h-12 rounded-full px-6"><Link to="/console/jobs/new"><Plus /> New job order</Link></Button>
      </div>
      {jobs.isLoading ? <Loader /> : (
        <div className="mt-6 space-y-3">
          {items.map((j) => <JobOrderRow key={j.id} job={j} />)}
          {items.length === 0 && <p className="py-16 text-center text-sm text-muted-foreground">No job orders here yet.</p>}
        </div>
      )}
      {jobs.hasNextPage && (
        <div className="mt-8 flex justify-center">
          <Button variant="outline" className="rounded-full px-8" disabled={jobs.isFetchingNextPage} onClick={() => jobs.fetchNextPage()}>Load more</Button>
        </div>
      )}
    </div>
  );
}