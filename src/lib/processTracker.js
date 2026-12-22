export const PHASES = [
  { id: 'medical', title: 'Medical (Home Country)', owner: 'supplier', options: ['Pending', 'Fit to Work', 'Not Fit'] },
  { id: 'selection', title: 'Selection', owner: 'admin', options: ['Pending', 'Selected', 'Not Selected'] },
  { id: 'tesda', title: 'TESDA Training', owner: 'supplier', options: ['Not Required', 'Required', 'Completed'] },
  { id: 'visa', title: 'Visa Issuance', owner: 'employer', options: ['Pending', 'Issued'] },
  { id: 'embassy', title: 'Embassy & Contract', owner: 'seller', options: ['Pending', 'Verified', 'Courier Sent', 'Received by PRA'] },
  { id: 'pdos', title: 'PDOS + OWWA', owner: 'supplier', options: ['Pending', 'Scheduled', 'Completed'] },
  { id: 'oec', title: 'OEC Issuance', owner: 'supplier', options: ['Pending', 'Issued'] },
  { id: 'ticket', title: 'Ticket & Deployment', owner: 'supplier', options: ['Pending', 'Ticket Booked', 'Deployed'] },
  { id: 'arrival', title: 'Arrival', owner: 'admin', options: ['Pending', 'Arrived'] },
  { id: 'uae_onboarding', title: 'UAE Onboarding', owner: 'admin', options: ['Pending', 'In Progress', 'Completed'] },
  { id: 'employment', title: 'Active Employment', owner: 'admin', options: ['Active', 'On Leave', 'Ended'] },
  { id: 'end', title: 'Contract End / Break', owner: 'admin', options: ['Pending', 'Benefits Paid', 'Cancelled', 'No Claims'] },
];

export function phaseStatus(tracker, phaseId) {
  return tracker?.[phaseId]?.status || 'Pending';
}

export function isPhaseDone(tracker, phaseId) {
  const s = phaseStatus(tracker, phaseId);
  return ['Fit to Work', 'Selected', 'Completed', 'Issued', 'Received by PRA', 'Deployed', 'Arrived', 'No Claims'].includes(s);
}

export function visaDaysLeft(tracker) {
  const issued = tracker?.visa?.issued_at;
  if (!issued) return null;
  const days = 60 - Math.floor((Date.now() - new Date(issued).getTime()) / 86400000);
  return days;
}

export function abuDhabiInsuranceDays(tracker, location) {
  if (location !== 'Abu Dhabi') return null;
  const arrived = tracker?.arrival?.arrived_at;
  if (!arrived) return null;
  const days = 14 - Math.floor((Date.now() - new Date(arrived).getTime()) / 86400000);
  return days;
}
