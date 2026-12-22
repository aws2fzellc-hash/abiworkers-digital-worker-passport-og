import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const { JobOrder, CandidateEvent, WorkerPassport, WorkerOffice } = base44.entities;
const CLOSED = ['Rejected', 'Back Out', 'Cancelled', 'Resigned'];
const byKey = (res, key) => Object.fromEntries(res.rows.map((r) => [r[key], r.count]));
const uniqueWorkers = (res) => res.rows.reduce((m, r) => ({ ...m, [r.agency_name]: (m[r.agency_name] || 0) + 1 }), {});
const totalEvents = (res) => res.rows.reduce((m, r) => ({ ...m, [r.agency_name]: (m[r.agency_name] || 0) + r.count }), {});

export default function useAgencyMetrics() {
  return useQuery({
    queryKey: ['jobCounts', 'metrics'],
    staleTime: 0,
    queryFn: async () => {
      const [orders, filled, submitted, selected, passports] = await Promise.all([
        JobOrder.aggregate({ groupBy: 'agency_id' }),
        JobOrder.aggregate({ query: { status: 'Filled' }, groupBy: 'agency_id' }),
        CandidateEvent.aggregate({ query: { to_status: 'Submitted to Agency' }, groupBy: ['agency_name', 'worker_id'] }),
        CandidateEvent.aggregate({ query: { to_status: 'Selected' }, groupBy: ['agency_name', 'worker_id'] }),
        WorkerPassport.filter({ agency_name: { $ne: null } }, { limit: 500 }),
      ]);

      const items = passports.items || passports || [];
      const ids = items.map((w) => w.id);
      const offices = ids.length ? (await WorkerOffice.filter({ worker_id: { $in: ids } }, { limit: 500 })).items || [] : [];
      const officeBy = Object.fromEntries(offices.map((o) => [o.worker_id, o.status]));

      const activeReferred = {};
      const closedReferred = {};
      for (const w of items) {
        if (!w.agency_name) continue;
        const st = officeBy[w.id] || 'Available';
        if (CLOSED.includes(st)) {
          closedReferred[w.agency_name] = (closedReferred[w.agency_name] || 0) + 1;
        } else {
          activeReferred[w.agency_name] = (activeReferred[w.agency_name] || 0) + 1;
        }
      }

      return {
        orders: byKey(orders, 'agency_id'),
        filled: byKey(filled, 'agency_id'),
        submitted: uniqueWorkers(submitted),
        selected: uniqueWorkers(selected),
        submissionEvents: totalEvents(submitted),
        activeReferred,
        closedReferred,
      };
    },
  });
}
