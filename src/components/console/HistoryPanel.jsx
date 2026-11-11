import { useInfiniteQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { fieldLabel } from '@/lib/audit';

export default function HistoryPanel({ workerId }) {
  const history = useInfiniteQuery({
    queryKey: ['history', workerId],
    initialPageParam: undefined,
    queryFn: ({ pageParam }) => base44.entities.ChangeLog.filter({ worker_id: workerId }, { sort: '-created_date', limit: 15, cursor: pageParam }),
    getNextPageParam: (p) => (p.has_more ? p.next_cursor : undefined),
  });
  const entries = (history.data?.pages || []).flatMap((p) => p.items);

  return (
    <section>
      <h2 className="font-heading text-2xl font-light">Change history</h2>
      <p className="mt-1 text-sm text-muted-foreground">Who changed what on this record, newest first.</p>
      <div className="mt-5 space-y-3">
        {entries.map((e) => (
          <div key={e.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm font-medium">{e.actor_name} <span className="font-normal text-muted-foreground">· {e.actor_role} · {e.area}</span></p>
              <p className="text-xs text-muted-foreground">{format(new Date(e.created_date), "d MMM yyyy 'at' HH:mm")}</p>
            </div>
            <ul className="mt-3 space-y-1.5 text-sm">
              {e.changes.map((c, i) => (
                <li key={i} className="break-words">
                  <span className="text-muted-foreground">{fieldLabel(c.field)}:</span> {c.from || 'empty'} <span className="text-accent">→</span> {c.to || 'empty'}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {!history.isLoading && entries.length === 0 && <p className="text-sm text-muted-foreground">No changes recorded yet.</p>}
      </div>
      {history.hasNextPage && (
        <Button variant="outline" className="mt-4 rounded-full px-8" disabled={history.isFetchingNextPage} onClick={() => history.fetchNextPage()}>Load more</Button>
      )}
    </section>
  );
}