import { useInfiniteQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/passportSchema';

export default function SubmissionHistory({ filter, showWorker }) {
  const history = useInfiniteQuery({
    queryKey: ['candidateHistory', filter],
    initialPageParam: undefined,
    queryFn: ({ pageParam }) => base44.entities.CandidateEvent.filter(filter, { sort: '-created_date', limit: 15, cursor: pageParam }),
    getNextPageParam: (p) => (p.has_more ? p.next_cursor : undefined),
  });
  const entries = (history.data?.pages || []).flatMap((p) => p.items);

  return (
    <section>
      <h2 className="font-heading text-2xl font-light">Submission history</h2>
      <p className="mt-1 text-sm text-muted-foreground">Every candidate step, who made it and when, newest first.</p>
      <div className="mt-5 space-y-3">
        {entries.map((e) => (
          <div key={e.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm font-medium">{showWorker ? e.worker_name || 'Unnamed applicant' : [e.job_title, e.agency_name].filter(Boolean).join(' · ')}</p>
              <p className="text-xs text-muted-foreground">{format(new Date(e.created_date), "dd/MM/yyyy 'at' HH:mm")}</p>
            </div>
            <p className="mt-2 text-sm">
              {e.note ? e.note : e.to_status === 'Expiry changed'
                ? <>Reservation expiry: {formatDate(e.expiry_from) || 'none'} <span className="text-accent">→</span> {formatDate(e.expiry_to)}</>
                : e.from_status ? <>{e.from_status} <span className="text-accent">→</span> {e.to_status}</> : `Added as ${e.to_status}`}
              {e.to_status === 'Reserved' && e.expiry_to && ` · held until ${formatDate(e.expiry_to)}`}
              <span className="text-muted-foreground"> · by {e.actor_name}</span>
            </p>
          </div>
        ))}
        {!history.isLoading && entries.length === 0 && <p className="text-sm text-muted-foreground">No submission history yet.</p>}
      </div>
      {history.hasNextPage && (
        <Button variant="outline" className="mt-4 rounded-full px-8" disabled={history.isFetchingNextPage} onClick={() => history.fetchNextPage()}>Load more</Button>
      )}
    </section>
  );
}