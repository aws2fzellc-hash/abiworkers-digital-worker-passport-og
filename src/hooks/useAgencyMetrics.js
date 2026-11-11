import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const { JobOrder, CandidateEvent } = base44.entities;
const byKey = (res, key) => Object.fromEntries(res.rows.map((r) => [r[key], r.count]));
// One row per agency and worker, so the number of rows is the number of different workers.
const uniqueWorkers = (res) => res.rows.reduce((m, r) => ({ ...m, [r.agency_name]: (m[r.agency_name] || 0) + 1 }), {});
const totalEvents = (res) => res.rows.reduce((m, r) => ({ ...m, [r.agency_name]: (m[r.agency_name] || 0) + r.count }), {});

// Per-agency counts: job orders by agency id, candidate movements by agency name.
export default function useAgencyMetrics() {
  return useQuery({
    queryKey: ['jobCounts', 'metrics'],
    staleTime: 0,
    queryFn: async () => {
      const [orders, filled, submitted, selected] = await Promise.all([
        JobOrder.aggregate({ groupBy: 'agency_id' }),
        JobOrder.aggregate({ query: { status: 'Filled' }, groupBy: 'agency_id' }),
        CandidateEvent.aggregate({ query: { to_status: 'Submitted to Agency' }, groupBy: ['agency_name', 'worker_id'] }),
        CandidateEvent.aggregate({ query: { to_status: 'Selected' }, groupBy: ['agency_name', 'worker_id'] }),
      ]);
      return {
        orders: byKey(orders, 'agency_id'), filled: byKey(filled, 'agency_id'),
        submitted: uniqueWorkers(submitted), selected: uniqueWorkers(selected), submissionEvents: totalEvents(submitted),
      };
    },
  });
}