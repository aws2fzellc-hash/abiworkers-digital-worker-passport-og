import { PREFERRED_POSITIONS, LIVING_ARRANGEMENTS, SKILLS } from '@/lib/passportSchema';

export const JOB_STATUSES = ['Open', 'On Hold', 'Filled', 'Cancelled'];
export const JOB_STATUS_CLASS = {
  Open: 'bg-primary text-primary-foreground',
  'On Hold': 'bg-accent/20 text-accent-foreground',
  Filled: 'bg-secondary text-secondary-foreground',
  Cancelled: 'bg-destructive/10 text-destructive',
};

export const jobFields = (agencyNames) => [
  { key: 'title', label: 'Job order title', type: 'text', required: true },
  { key: 'agency_name', label: 'Partner agency', type: 'select', options: agencyNames },
  { key: 'status', label: 'Status', type: 'select', options: JOB_STATUSES },
  { key: 'position', label: 'Position', type: 'select', options: PREFERRED_POSITIONS },
  { key: 'quantity', label: 'Workers needed', type: 'number' },
  { key: 'salary_offered', label: 'Monthly salary offered (AED)', type: 'number' },
  { key: 'needed_by', label: 'Needed by', type: 'date' },
  { key: 'nationality', label: 'Preferred nationality', type: 'country' },
  { key: 'location_type', label: 'Worker location', type: 'select', options: ['Inside UAE', 'Outside UAE'] },
  { key: 'living_arrangement', label: 'Living arrangement', type: 'select', options: LIVING_ARRANGEMENTS },
  { key: 'english_level', label: 'Minimum English', type: 'select', options: ['Basic', 'Intermediate', 'Fluent'] },
  { key: 'min_experience_months', label: 'Minimum experience (months)', type: 'number' },
  { key: 'required_skills', label: 'Required skills', type: 'multi', options: SKILLS },
  { key: 'notes', label: 'Notes', type: 'textarea' },
];

export const MATCH_PARTS = [
  ['position', 'Position', 25], ['skills', 'Skills', 25], ['experience', 'Experience', 15], ['english', 'English', 10],
  ['salary', 'Salary', 10], ['nationality', 'Nationality', 5], ['location', 'Location', 5], ['arrangement', 'Arrangement', 5],
];