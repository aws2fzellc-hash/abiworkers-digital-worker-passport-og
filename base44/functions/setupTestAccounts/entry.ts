import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// TEMPORARY — for testing only. Delete after use.
const TEST_ACCOUNTS = [
  { email: 'aws2fzellc@gmail.com', role: 'admin', staff_type: 'admin' },
  { email: 'abicad72@gmail.com', role: 'user' }, // Applicant
  { email: 'abistravelntours@gmail.com', agency_portal_role: 'supply' },
  { email: 'heesfz.com@gmail.com', agency_portal_role: 'demand' },
  { email: 'abicadigal72@gmail.com', agency_portal_role: 'seller' },
];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin only' }, { status: 403 });
    }

    const db = base44.asServiceRole.entities;
    const results = [];

    for (const acc of TEST_ACCOUNTS) {
      const users = await db.User.filter({ email: acc.email });
      const u = (users.items || users || [])[0];
      if (!u) {
        results.push({ email: acc.email, status: 'User not found — register first' });
        continue;
      }

      const patch = {};
      if (acc.role) patch.role = acc.role;
      if (acc.staff_type) patch.staff_type = acc.staff_type;
      if (acc.agency_portal_role) patch.agency_portal_role = acc.agency_portal_role;

      if (Object.keys(patch).length) {
        await db.User.update(u.id, patch);
        results.push({ email: acc.email, status: 'Updated', patch });
      } else {
        results.push({ email: acc.email, status: 'No changes' });
      }
    }

    return Response.json({ ok: true, results });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
