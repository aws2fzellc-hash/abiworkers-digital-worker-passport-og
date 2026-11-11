import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import Loader from '@/components/Loader';
import BarList from '@/components/console/BarList';

const P = base44.entities.WorkerPassport;
const O = base44.entities.WorkerOffice;
const toRows = (res, key) => res.rows.map((r) => [r[key] || 'Not set', r.count]).sort((a, b) => b[1] - a[1]);

export default function Reports() {
  const { data } = useQuery({
    queryKey: ['reports'],
    queryFn: async () => {
      const [total, ready, approved, shared, source, nationality, location, status] = await Promise.all([
        P.count(), P.count({ is_ready: true }), O.count({ approved: true }), O.count({ sharing_authorized: true }),
        P.aggregate({ groupBy: 'applicant_source' }), P.aggregate({ groupBy: 'nationality' }),
        P.aggregate({ groupBy: 'location_type' }), O.aggregate({ groupBy: 'status' }),
      ]);
      return {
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
      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {data.stats.map(([label, n]) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-5">
            <p className="font-heading text-4xl font-light">{n}</p>
            <p className="mt-1 text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {data.charts.map(([title, rows]) => <BarList key={title} title={title} rows={rows} />)}
      </div>
    </div>
  );
}