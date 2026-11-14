import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export const JobCandidate = base44.entities.JobCandidate;
export const CANDIDATE_STATUSES = ['Matched', 'Shortlisted', 'Submitted to Agency', 'Interview Requested', 'Interview Scheduled', 'Selected', 'Offer Made', 'Offer Accepted', 'Offer Declined', 'Reserved', 'Withdrawn', 'Rejected'];

export default function useJobCandidates(jobId) {
  return useQuery({
    queryKey: ['jobCandidates', jobId],
    queryFn: async () => (await JobCandidate.filter({ job_order_id: jobId }, { sort: '-created_date', limit: 200 })).items,
  });
}