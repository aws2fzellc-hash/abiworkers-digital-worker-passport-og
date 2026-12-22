import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import Loader from '@/components/Loader';
import MatchList from '@/components/console/MatchList';
import CandidateList from '@/components/console/CandidateList';
import JobOrderProgress from '@/components/console/JobOrderProgress';
import SubmissionHistory from '@/components/console/SubmissionHistory';
import { JOB_STATUS_CLASS } from '@/lib/jobOrders';
import { formatDate } from '@/lib/passportSchema';

export default function JobOrderDetail() {
  const { id } = useParams();
  const { data: job, isLoading } = useQuery({ queryKey: ['jobOrder', id], queryFn: () => base44.entities.JobOrder.get(id) });
  if (isLoading) return <Loader />;

  const facts = [
    ['Position', job.position], ['Workers needed', job.quantity], ['Salary offered', job.salary_offered && `AED ${job.salary_offered}`],
    ['Needed by', formatDate(job.needed_by)], ['Nationality', job.nationality], ['Worker location', job.location_type],
    ['Arrangement', job.living_arrangement], ['Minimum English', job.english_level],
    ['Minimum experience', job.min_experience_months && `${job.min_experience_months} months`],
    ['Required skills', (job.required_skills || []).join(', ')], ['Notes', job.notes],
  ].filter(([, v]) => v);

  return (
    <div>
      <Link to="/console/jobs" className="text-sm text-muted-foreground transition-colors hover:text-foreground">← Job orders</Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.3em] text-accent">{job.agency_name || 'No partner agency'}</p>
          <h1 className="mt-3 font-heading text-4xl font-light sm:text-5xl">{job.title}</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className={`rounded-full px-3 py-1.5 text-xs ${JOB_STATUS_CLASS[job.status] || JOB_STATUS_CLASS.Open}`}>{job.status || 'Open'}</span>
          <Button asChild variant="outline" className="rounded-full px-6"><Link to={`/console/jobs/${id}/edit`}>Edit</Link></Button>
        </div>
      </div>

      <JobOrderProgress jobId={id} job={job} />

      <dl className="mt-8 grid gap-x-8 gap-y-4 rounded-3xl border border-border bg-card p-6 sm:grid-cols-2 lg:grid-cols-3">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-sm">{value}</dd>
          </div>
        ))}
        {facts.length === 0 && <p className="text-sm text-muted-foreground">No requirements set, so every ready worker matches equally.</p>}
      </dl>
      <CandidateList jobId={id} job={job} />
      <MatchList jobId={id} job={job} />
      <div className="mt-10"><SubmissionHistory filter={{ job_order_id: id }} showWorker /></div>
    </div>
  );
}
