export const PHASES = [
  { id: 'medical', title: 'Medical (Home Country)', owner: 'supplier' },
  { id: 'selection', title: 'Selection', owner: 'admin' },
  { id: 'tesda', title: 'TESDA Training', owner: 'supplier' },
  { id: 'visa', title: 'Visa Issuance', owner: 'employer' },
  { id: 'embassy', title: 'Embassy & Contract', owner: 'seller' },
  { id: 'pdos', title: 'PDOS + OWWA', owner: 'supplier' },
  { id: 'oec', title: 'OEC Issuance', owner: 'supplier' },
  { id: 'ticket', title: 'Ticket & Deployment', owner: 'supplier' },
  { id: 'arrival', title: 'Arrival', owner: 'admin' },
  { id: 'uae_onboarding', title: 'UAE Onboarding', owner: 'admin' },
  { id: 'employment', title: 'Active Employment', owner: 'admin' },
  { id: 'end', title: 'Contract End / Break', owner: 'admin' },
];

export const MEDICAL_STATUS = ['Pending', 'Fit to Work', 'Not Fit'];
export const TESDA_STATUS = ['Not Required', 'Required', 'Completed'];

export function phaseStatus(tracker, phaseId) {
  return tracker?.[phaseId]?.status || 'Pending';
}

export function isPhaseDone(tracker, phaseId) {
  const s = phaseStatus(tracker, phaseId);
  return s === 'Completed' || s === 'Fit to Work' || s === 'Not Required' || s === 'Issued' || s === 'Arrived';
}
