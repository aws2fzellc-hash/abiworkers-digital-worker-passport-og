import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Partner agencies an applicant can pick from. Returns only the name, location and id,
// never the agency's contact details.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const res = await base44.asServiceRole.entities.Agency.list('name', 500);
    const rows = Array.isArray(res) ? res : (res.items || []);
    return Response.json({ agencies: rows.map((a) => ({ id: a.id, name: a.name, location: a.location || '' })) });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}