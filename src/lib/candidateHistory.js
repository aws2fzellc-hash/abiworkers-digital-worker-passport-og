import { base44 } from '@/api/base44Client';

// Records one step of a worker's journey on a job order.
export async function logCandidateEvent(job, worker, from, to, extra) {
  const me = await base44.auth.me();
  await base44.entities.CandidateEvent.create({
    job_order_id: job.id,
    job_title: job.title,
    agency_name: job.agency_name,
    worker_id: worker.id,
    worker_name: worker.name,
    from_status: from,
    to_status: to,
    actor_name: me.full_name || me.email,
    ...extra,
  });
}