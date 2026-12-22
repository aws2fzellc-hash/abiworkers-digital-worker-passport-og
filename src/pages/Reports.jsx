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
const WORKER_STATUSES = ['Available', 'Under Review', 'Selected', 'Hired', 'Deployed', 'Rejected', 'Cancelled', 'Back Out', 'Resigned'];
const AVAILABILITY = ['Available Now', 'Available From Date', 'Not Available'];
const toRows = (res, key) => (res?.rows || []).map((r) => [r[key] || 'Not set', r.count]).sort((a, b) => b[1] - a[1]);
const countOf = (res, key, value) => res?.rows?.find((r) => r[key] === value)?.count || 0;

function median(nums) {
  if (!nums.length) return null;
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
}

export default function Reports() {
  const { data } = useQuery({
    queryKey: ['reports', 'v2'],
    queryFn: async () => {
      const [total, ready, approved, shared, source, nationality, location, status, open, filled, reservations, events, submitted, selected, availability, rejectedCand, rejectedOffice, offerAcceptedEvents, agencies] = await Promise.all([
        P.count(), P.count({ is_ready: true }), O.count({ approved: true }), O.count({ sharing_authorized: true }),
        P.aggregate({ groupBy: 'applicant_source' }), P.aggregate({ groupBy: 'nationality' }),
        P.aggregate({ groupBy: 'location_type' }), O.aggregate({ groupBy: 'status' }),
        JobOrder.count({ status: 'Open' }), JobOrder.count({ status: 'Filled' }),
        JobCandidate.count({ status: 'Reserved', reserved_until: { $gte: format(new Date(), 'yyyy-MM-dd') } }),
        CandidateEvent.count({ to_status: 'Submitted to Agency' }),
        CandidateEvent.aggregate({ query: { to_status: 'Submitted to Agency' }, groupBy: 'worker_id' }),
        CandidateEvent.aggregate({ query: { to_status: 'Selected' }, groupBy: 'worker_id' }),
        P.aggregate({ groupBy: 'availability_status' }),
        JobCandidate.count({ status: 'Rejected' }),
        O.count({ status: 'Rejected' }),
        CandidateEvent.filter({ to_status: 'Offer Accepted' }, { sort: '-created_date', limit: 200 }),
        base44.entities.Agency.filter({}, { limit: 100 }),
      ]);

      // Approximate time-to-hire: days from first Matched/added event to Offer Accepted per worker (sample).
      const accepted = offerAcceptedEvents.items || offerAcceptedEvents || [];
      const daysList = [];
      for (const ev of accepted.slice(0, 40)) {
        if (!ev.worker_id || !ev.created_date) continue;
        const earlier = await CandidateEvent.filter(
          { worker_id: ev.worker_id, job_order_id: ev.job_order_id },
          { sort: 'created_date', limit: 5 },
        );
        const first = (earlier.items || earlier || [])[0];
        if (!first?.created_date) continue;
        const d0 = new Date(first.created_date).getTime();
        const d1 = new Date(ev.created_date).getTime();
        if (Number.isFinite(d0) && Number.isFinite(d1) && d1 >= d0) {
          daysList.push(Math.round((d1 - d0) / 86400000));
        }
      }
      const medDays = median(daysList);

      const sourceRows = toRows(source, 'applicant_source');
      const hiredByStatus = countOf(status, 'status', 'Hired') + countOf(status, 'status', 'Deployed');

      const agencyItems = agencies.items || agencies || [];
      const demandAgencies = agencyItems.filter((a) => (a.agency_type || 'Demand') !== 'Supply').length;
      const supplyAgencies = agencyItems.filter((a) => a.agency_type === 'Supply' || a.agency_type === 'Both').length;

      const avail = AVAILABILITY.map((a) => [a, countOf(availability, 'availability_status', a)]);
      return {
        stats: [['Total workers', total], ['Ready applicants', ready], ['Approved', approved], ['Sharing authorized', shared]],
        stages: WORKER_STATUSES.map((s) => [s, countOf(status, 'status', s)]),
        pipeline: [['Open job orders', open], ['Filled job orders', filled], ['Active reservations', reservations],
          ['Total submission events', events], ['Unique workers submitted', submitted.rows?.length || 0], ['Unique workers selected', selected.rows?.length || 0]],
        quality: [
          ['Candidate rejections (on job orders)', rejectedCand],
          ['Globally rejected workers', rejectedOffice],
          ['Median days to offer accept (sample)', medDays ?? '—'],
          ['Hired + Deployed', hiredByStatus],
          ['Demand agencies', demandAgencies],
          ['Supply agencies', supplyAgencies],
        ],
        availability: [...avail, ['Not set', total - avail.reduce((s, [, n]) => s + n, 0)]],
        charts: [
          ['By applicant source (effectiveness)', sourceRows],
          ['By nationality', toRows(nationality, 'nationality')],
          ['By location', toRows(location, 'location_type')],
        ],
        facts: { total, ready, open, reservations, events, submitted: submitted.rows?.length || 0, selected: selected.rows?.length || 0, availableNow: avail[0][1], notAvailable: avail[2][1] },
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
      <StatGrid title="Quality & time-to-hire" stats={data.quality} className="sm:grid-cols-3 lg:grid-cols-6" />
      <AgencyPerformance />
      <StatGrid title="Availability snapshot" stats={data.availability} />
      <StrategicObservations facts={data.facts} />
      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        {data.charts.map(([title, rows]) => <BarList key={title} title={title} rows={rows} />)}
      </div>
      <p className="mt-8 text-xs text-muted-foreground">
        Time-to-hire is the median days from the first candidate event on a job order to Offer Accepted (sample of recent accepts). Source chart shows where applicants came from — pair with Hired counts in the stages row for effectiveness.
      </p>
    </div>
  );
}
