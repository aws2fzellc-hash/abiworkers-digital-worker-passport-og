import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import Loader from '@/components/Loader';
import BarList from '@/components/console/BarList';
import StatGrid from '@/components/console/StatGrid';
import { format } from 'date-fns';

const P = base44.entities.WorkerPassport;
const O = base44.entities.WorkerOffice;
const { JobOrder, JobCandidate, CandidateEvent } = base44.entities;
const toRows = (res, key) => res.rows.map((r) => [r[key] || 'Not set', r.count]).sort((a, b) => b[1] - a[1]);

export default function Reports() {
  const { data } = useQuery({
    queryKey: ['reports'],
    queryFn: async () => {
      const [total, ready, approved, shared, source, nationality, location, status, open, filled, reservations, events, submitted, selected] = await Promise.all([
        P.count(), P.count({ is_ready: true }), O.count({ approved: true }), O.count({ sharing_authorized: true }),
        P.aggregate({ groupBy: 'applicant_source' }), P.aggregate({ groupBy: 'nationality' }),
        P.aggregate({ groupBy: 'location_type' }), O.aggregate({ groupBy: 'status' }),
        JobOrder.count({ status: 'Open' }), JobOrder.count({ status: 'Filled' }),
        JobCandidate.count({ status: 'Reserved', reserved_until: { $gte: format(new Date(), 'yyyy-MM-dd') } }),
        CandidateEvent.count({ to_status: 'Submitted to Agency' }),
        CandidateEvent.aggregate({ query: { to_status: 'Submitted to Agency' }, groupBy: 'worker_id' }),
        CandidateEvent.aggregate({ query: { to_status: 'Selected' }, groupBy: 'worker_id' }),
      ]);
      return {
        pipeline: [['Open job orders', open], ['Filled job orders', filled], ['Active reservations', reservations],
          ['Total submission events', events], ['Unique workers submitted', submitted.rows.length], ['Unique workers selected', selected.rows.length]],
        stats: [['Total workers', total], ['Ready applicants', ready], ['Approved', approved], ['Sharing authorized', shared]],
        charts: [['By status (reviewed workers)', toRows(status, 'status')], ['By applicant source', toRows(source, 'applicant_source')],
          ['By nationality', toRows(nationality, 'nationality')], ['By location', toRows(location, 'location_type')]],
      };
    },
  });
  if (!data) return <Loader />;
  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Overview</p>
      <h1 className="mt-3 font-heading text-4xl font-light sm:text-5xl">Reports</h1>
      <StatGrid stats={data.stats} />
      <StatGrid title="Recruitment pipeline" stats={data.pipeline} className="sm:grid-cols-3 lg:grid-cols-6" />
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {data.charts.map(([title, rows]) => <BarList key={title} title={title} rows={rows} />)}
      </div>
    </div>
  );
}