import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import Loader from '@/components/Loader';
import BarList from '@/components/console/BarList';
import StatGrid from '@/components/console/StatGrid';
import AgencyPerformance from '@/components/console/AgencyPerformance';
import StrategicObservations from '@/components/console/StrategicObservations';
import { format } from 'date-fns';

const P = base44.entities.WorkerPassport;
const O = base44.entities.WorkerOffice;
const { JobOrder, JobCandidate, CandidateEvent } = base44.entities;
const WORKER_STATUSES = ['Available', 'Selected', 'Hired', 'Deployed', 'Cancelled', 'Back Out', 'Resigned'];
const AVAILABILITY = ['Available Now', 'Available From Date', 'Not Available'];
const toRows = (res, key) => res.rows.map((r) => [r[key] || 'Not set', r.count]).sort((a, b) => b[1] - a[1]);
const countOf = (res, key, value) => res.rows.find((r) => r[key] === value)?.count || 0;

export default function Reports() {
  const { data } = useQuery({
    queryKey: ['reports'],
    queryFn: async () => {
      const [total, ready, approved, shared, source, nationality, location, status, open, filled, reservations, events, submitted, selected, availability] = await Promise.all([
        P.count(), P.count({ is_ready: true }), O.count({ approved: true }), O.count({ sharing_authorized: true }),
        P.aggregate({ groupBy: 'applicant_source' }), P.aggregate({ groupBy: 'nationality' }),
        P.aggregate({ groupBy: 'location_type' }), O.aggregate({ groupBy: 'status' }),
        JobOrder.count({ status: 'Open' }), JobOrder.count({ status: 'Filled' }),
        JobCandidate.count({ status: 'Reserved', reserved_until: { $gte: format(new Date(), 'yyyy-MM-dd') } }),
        CandidateEvent.count({ to_status: 'Submitted to Agency' }),
        CandidateEvent.aggregate({ query: { to_status: 'Submitted to Agency' }, groupBy: 'worker_id' }),
        CandidateEvent.aggregate({ query: { to_status: 'Selected' }, groupBy: 'worker_id' }),
        P.aggregate({ groupBy: 'availability_status' }),
      ]);
      const avail = AVAILABILITY.map((a) => [a, countOf(availability, 'availability_status', a)]);
      return {
        stats: [['Total workers', total], ['Ready applicants', ready], ['Approved', approved], ['Sharing authorized', shared]],
        stages: WORKER_STATUSES.map((s) => [s, countOf(status, 'status', s)]),
        pipeline: [['Open job orders', open], ['Filled job orders', filled], ['Active reservations', reservations],
          ['Total submission events', events], ['Unique workers submitted', submitted.rows.length], ['Unique workers selected', selected.rows.length]],
        availability: [...avail, ['Not set', total - avail.reduce((s, [, n]) => s + n, 0)]],
        charts: [['By applicant source', toRows(source, 'applicant_source')], ['By nationality', toRows(nationality, 'nationality')], ['By location', toRows(location, 'location_type')]],
        facts: { total, ready, open, reservations, events, submitted: submitted.rows.length, selected: selected.rows.length, availableNow: avail[0][1], notAvailable: avail[2][1] },
      };
    },
  });
  if (!data) return <Loader />;
  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Overview</p>
      <h1 className="mt-3 font-heading text-4xl font-light sm:text-5xl">Reports</h1>
      <StatGrid title="Worker pipeline" stats={data.stats} />
      <div className="-mt-5"><StatGrid stats={data.stages} className="sm:grid-cols-4 lg:grid-cols-7" /></div>
      <StatGrid title="Recruitment pipeline" stats={data.pipeline} className="sm:grid-cols-3 lg:grid-cols-6" />
      <AgencyPerformance />
      <StatGrid title="Availability snapshot" stats={data.availability} />
      <StrategicObservations facts={data.facts} />
      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        {data.charts.map(([title, rows]) => <BarList key={title} title={title} rows={rows} />)}
      </div>
    </div>
  );
}