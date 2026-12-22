export const NEXT_STATUSES = {
  Available: ['Under Review', 'Rejected', 'Cancelled', 'Back Out'],
  'Under Review': ['Selected', 'Rejected', 'Cancelled', 'Back Out'],
  Selected: ['Hired', 'Rejected', 'Cancelled', 'Back Out'],
  Hired: ['Deployed', 'Resigned', 'Cancelled'],
  Deployed: ['Resigned'],
  Rejected: [],
  Cancelled: [],
  'Back Out': [],
  Resigned: [],
};

export function canMoveTo(from, to, isAdmin = false) {
  if (!from || !to || from === to) return true;
  if (isAdmin) return true; // admin override
  const allowed = NEXT_STATUSES[from] || [];
  return allowed.includes(to);
}

export function nextOptions(from, isAdmin = false) {
  if (isAdmin) return null; // show all
  return NEXT_STATUSES[from] || [];
}
