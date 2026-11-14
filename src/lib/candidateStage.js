import { formatDate } from '@/lib/passportSchema';

export const INTERVIEW_RESULTS = ['Pending', 'Passed', 'Failed', 'No Show'];
export const STAGE_KEYS = ['interview_date', 'interview_time', 'interviewer', 'interview_result', 'interview_notes', 'offer_salary', 'offer_date', 'offer_notes'];

const line = (title, parts) => {
  const shown = parts.filter(Boolean);
  return shown.length ? `${title} ${shown.join(' · ')}` : '';
};

// One short line each for the interview and the offer, leaving out anything not filled in.
export const stageSummary = (c) => [
  line('Interview', [formatDate(c.interview_date), c.interview_time, c.interviewer && `with ${c.interviewer}`, c.interview_result]),
  line('Offer', [c.offer_salary > 0 && `AED ${Number(c.offer_salary).toLocaleString('en')}`, c.offer_date && `made ${formatDate(c.offer_date)}`]),
].filter(Boolean);