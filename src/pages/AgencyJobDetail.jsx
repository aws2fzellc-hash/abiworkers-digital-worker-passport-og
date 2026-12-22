import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Pencil } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import Loader from '@/components/Loader';
import { JOB_STATUS_CLASS } from '@/lib/jobOrders';
import { formatDate } from '@/lib/passportSchema';
import LimitedTracker from '@/components/tracker/LimitedTracker';

export default function AgencyJobDetail() {
  const { id } = useParams();
  const detail = useQuery({
    queryKey: ['agencyPortal', 'job', id],
    queryFn: async () => (await base44.functions.invoke('agencyPortal', { action: 'get', id })).data,
  });

  if (detail.isLoading) return <Loader />;
  if (detail.data?.error || !detail.data?.job) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-muted-foreground">{detail.data?.error || 'Job order not found'}</p>
        <Button asChild className="mt-4 rounded-full"><Link to="/agency">Back</Link></Button>
      </div>
    );
  }

  const j = detail.data.job;
  const rows = [
    ['Position', j.position],
    ['Workers needed', j.quantity],
    ['Salary offered', j.salary_offered != null && j.salary_offered !== '' ? `AED ${Number(j.salary_offered).toLocaleString('en')}` : null],
    ['Needed by', j.needed_by ? formatDate(j.needed_by) : null],
    ['Nationality', j.nationality],
    ['Location', j.location_type],
    ['Living arrangement', j.living_arrangement],
    ['English', j.english_level],
    ['Min experience (months)', j.min_experience_months],
    ['Required skills', Array.isArray(j.required_skills) ? j.required_skills.join(', ') : j.required_skills],
    ['Notes', j.notes],
  ].filter(([, v]) => v !== null && v !== undefined && v !== '');

  return (
    <div>
      <Link to="/agency" className="text-sm text-muted-foreground hover:text-foreground">← My job orders</Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-accent">{detail.data.agency?.name || 'Agency'}</p>
          <h1 className="mt-2 font-heading text-4xl font-light">{j.title}</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-xs ${JOB_STATUS_CLASS[j.status] || 'bg-muted'}`}>{j.status}</span>
          <Button asChild variant="outline" className="rounded-full">
            <Link to={`/agency/jobs/${id}/edit`}><Pencil className="h-4 w-4" /> Edit</Link>
          </Button>
        </div>
      </div>

      <div className="mt-8 rounded-3xl border border-border bg-card p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-sm">{String(value)}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-8">
        <LimitedTracker role="employer" />
        <p className="mt-3 text-xs text-muted-foreground">Full candidate trackers appear here once workers are matched to this job order.</p>
      </div>
    </div>
  );
}
