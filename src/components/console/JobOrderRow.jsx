import { Link } from 'react-router-dom';
import { JOB_STATUS_CLASS } from '@/lib/jobOrders';

export default function JobOrderRow({ job }) {
  const facts = [job.agency_name, job.position, job.quantity && `${job.quantity} needed`, job.salary_offered && `AED ${job.salary_offered}`].filter(Boolean);
  return (
    <Link to={`/console/jobs/${job.id}`} className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40">
      <div className="min-w-0">
        <p className="font-heading text-lg">{job.title}</p>
        <p className="truncate text-sm text-muted-foreground">{facts.join(' · ') || 'No details'}</p>
      </div>
      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] ${JOB_STATUS_CLASS[job.status] || JOB_STATUS_CLASS.Open}`}>{job.status || 'Open'}</span>
    </Link>
  );
}