import { SECTIONS, OFFICE_SECTIONS } from '@/lib/passportSchema';

const LABELS = Object.fromEntries([...SECTIONS, ...OFFICE_SECTIONS].flatMap((s) => s.fields).map((f) => [f.key, f.label]));
LABELS.consent_accepted = 'Declaration signed';
LABELS.employee_number = 'Employee number';
LABELS.hr_code = 'HR code';

export const fieldLabel = (key) => LABELS[key] || key;