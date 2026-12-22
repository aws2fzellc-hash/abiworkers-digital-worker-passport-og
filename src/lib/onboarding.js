import { filled, formatDate } from '@/lib/passportSchema';

/** Checklist steps for post-hire onboarding and deployment. */
export const ONBOARDING_STEPS = [
  {
    id: 'documents',
    title: 'Documents verified',
    section: 'application',
    done: (o) => o?.documents_verified === true,
    detail: (o) => (o?.documents_verified ? 'Verified' : 'Pending staff verification'),
  },
  {
    id: 'approved',
    title: 'Profile approved',
    section: 'application',
    done: (o) => o?.approved === true,
    detail: (o) => (o?.approved ? 'Approved' : 'Not approved yet'),
  },
  {
    id: 'home_medical',
    title: 'Home country medical',
    section: 'medicalStatus',
    done: (o) => o?.home_medical_status === 'Passed',
    detail: (o) => o?.home_medical_status || 'Not set',
  },
  {
    id: 'uae_medical',
    title: 'UAE medical',
    section: 'medicalStatus',
    done: (o) => o?.uae_medical_status === 'Passed',
    detail: (o) => o?.uae_medical_status || 'Not set',
  },
  {
    id: 'package',
    title: 'Employment package',
    section: 'package',
    done: (o) => filled(o?.position) || filled(o?.package_name),
    detail: (o) => [o?.package_name, o?.position, o?.contract_period].filter(Boolean).join(' · ') || 'Not set',
  },
  {
    id: 'salary',
    title: 'Salary package',
    section: 'salary',
    done: (o) => Number(o?.basic_salary) > 0,
    detail: (o) => (Number(o?.basic_salary) > 0 ? `Basic AED ${Number(o.basic_salary).toLocaleString('en')}` : 'Not set'),
  },
  {
    id: 'mol',
    title: 'MOL number',
    section: 'mol',
    done: (o) => filled(o?.mol_number),
    detail: (o) => o?.mol_number || 'Not set',
  },
  {
    id: 'visa',
    title: 'Visa details',
    section: 'visa',
    done: (o) => filled(o?.visa_type) && filled(o?.visa_issue_date),
    detail: (o) => {
      const parts = [o?.visa_type, o?.visa_issue_date && `issued ${formatDate(o.visa_issue_date)}`, o?.visa_expiry_date && `expires ${formatDate(o.visa_expiry_date)}`].filter(Boolean);
      return parts.join(' · ') || 'Not set';
    },
  },
  {
    id: 'entry',
    title: 'UAE entry / center arrival',
    section: 'visa',
    done: (o) => filled(o?.uae_entry_date) || filled(o?.center_arrival_date),
    detail: (o) => {
      const parts = [o?.center_arrival_date && `Center ${formatDate(o.center_arrival_date)}`, o?.uae_entry_date && `Entry ${formatDate(o.uae_entry_date)}`].filter(Boolean);
      return parts.join(' · ') || 'Not set';
    },
  },
  {
    id: 'travel',
    title: 'Travel & flight',
    section: 'deployment',
    done: (o) => filled(o?.travel_date) || filled(o?.flight_details),
    detail: (o) => {
      const parts = [o?.travel_date && formatDate(o.travel_date), o?.flight_details].filter(Boolean);
      return parts.join(' · ') || 'Not set';
    },
  },
  {
    id: 'deployment_date',
    title: 'Deployment date',
    section: 'deployment',
    done: (o) => filled(o?.deployment_date),
    detail: (o) => (o?.deployment_date ? formatDate(o.deployment_date) : 'Not set'),
  },
  {
    id: 'arrival',
    title: 'Arrival confirmed',
    section: 'deployment',
    done: (o) => o?.arrival_confirmed === true,
    detail: (o) => (o?.arrival_confirmed ? 'Confirmed' : 'Not confirmed'),
  },
  {
    id: 'deployed_status',
    title: 'Status set to Deployed',
    section: 'application',
    done: (o) => o?.status === 'Deployed',
    detail: (o) => o?.status || 'Available',
  },
];

export function onboardingProgress(office) {
  const steps = ONBOARDING_STEPS.map((s) => ({ ...s, complete: s.done(office), detail: s.detail(office) }));
  const done = steps.filter((s) => s.complete).length;
  const total = steps.length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  return { steps, done, total, percent };
}
