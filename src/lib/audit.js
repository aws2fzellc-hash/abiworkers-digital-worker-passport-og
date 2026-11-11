import { base44 } from '@/api/base44Client';
import { SECTIONS, OFFICE_SECTIONS, formatValue } from '@/lib/passportSchema';
import { isStaff, isFullAdmin } from '@/lib/roles';

const FIELDS = Object.fromEntries([...SECTIONS, ...OFFICE_SECTIONS].flatMap((s) => s.fields).map((f) => [f.key, f]));
FIELDS.consent_accepted = { key: 'consent_accepted', label: 'Declaration signed', type: 'switch' };

const norm = (v) => (v === '' || v === undefined ? null : v);
const show = (field, data) => {
  const v = data?.[field.key];
  if (field.type === 'list') return v?.length ? `${v.length} record(s)` : '';
  if (field.type === 'rating') return v ? Object.entries(v).filter(([, n]) => n > 0).map(([k, n]) => `${k} ${n}`).join(', ') : '';
  return formatValue(field, data || {});
};

// Records who changed which fields on a worker's record.
export async function logChanges({ me, workerId, workerName, area, before, patch }) {
  const changes = Object.keys(patch)
    .filter((k) => FIELDS[k] && FIELDS[k].type !== 'computed' && JSON.stringify(norm(before?.[k])) !== JSON.stringify(norm(patch[k])))
    .map((k) => ({ field: FIELDS[k].label, from: show(FIELDS[k], before), to: show(FIELDS[k], patch) }));
  if (!changes.length) return;
  await base44.entities.ChangeLog.create({
    worker_id: workerId, worker_name: workerName || '', area, changes,
    actor_name: me.full_name || me.email,
    actor_role: isStaff(me) ? (isFullAdmin(me) ? 'Admin' : 'Recruiter') : 'Applicant',
  });
}