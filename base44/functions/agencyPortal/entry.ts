import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const JOB_KEYS = [
  'title', 'status', 'position', 'quantity', 'salary_offered', 'needed_by',
  'nationality', 'location_type', 'living_arrangement', 'english_level',
  'min_experience_months', 'required_skills', 'notes',
];
const CLOSED = ['Rejected', 'Back Out', 'Cancelled', 'Resigned'];

async function loadAgencyContext(base44, user) {
  const agencyId = user.agency_id;
  if (!agencyId) return { error: 'Not linked to an agency', status: 403 };
  const agency = await base44.asServiceRole.entities.Agency.get(agencyId).catch(() => null);
  if (!agency) return { error: 'Agency not found', status: 404 };
  return { agency };
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = body.action || 'list';
    const db = base44.asServiceRole.entities;

    if (action === 'linkUser') {
      if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
      const { user_id, agency_id, agency_portal_role } = body;
      if (!user_id || !agency_id) return Response.json({ error: 'user_id and agency_id required' }, { status: 400 });
      const agency = await db.Agency.get(agency_id).catch(() => null);
      if (!agency) return Response.json({ error: 'Agency not found' }, { status: 404 });
      await db.User.update(user_id, {
        agency_id,
        agency_portal_role: agency_portal_role || 'demand',
      });
      return Response.json({ ok: true, agency_name: agency.name });
    }

    if (action === 'unlinkUser') {
      if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
      if (!body.user_id) return Response.json({ error: 'user_id required' }, { status: 400 });
      await db.User.update(body.user_id, { agency_id: '', agency_portal_role: '' });
      return Response.json({ ok: true });
    }

    if (action === 'me') {
      if (!user.agency_id || !user.agency_portal_role) {
        return Response.json({ portal: false });
      }
      const agency = await db.Agency.get(user.agency_id).catch(() => null);
      return Response.json({
        portal: true,
        role: user.agency_portal_role,
        agency_id: user.agency_id,
        agency_name: agency?.name || '',
        agency_type: agency?.agency_type || 'Demand',
      });
    }

    const ctx = await loadAgencyContext(base44, user);
    if (ctx.error) return Response.json({ error: ctx.error }, { status: ctx.status });
    const { agency } = ctx;

    // Seller Partner: list assigned workers
    if (action === 'listAssigned') {
      const role = (user.agency_portal_role || '').toLowerCase();
      const type = agency.agency_type || 'Demand';
      if (role !== 'seller' && type !== 'Seller' && type !== 'Both') {
        return Response.json({ error: 'Not a seller partner' }, { status: 403 });
      }
      const offices = await db.WorkerOffice.filter({ seller_agency_id: agency.id }, { sort: '-updated_date', limit: 100 });
      const officeItems = offices.items || offices || [];
      const ids = officeItems.map((o) => o.worker_id).filter(Boolean);
      const passports = ids.length ? (await db.WorkerPassport.filter({ id: { $in: ids } }, { limit: 100 })).items || [] : [];
      const passportBy = Object.fromEntries(passports.map((p) => [p.id, p]));
      const items = officeItems.map((o) => {
        const w = passportBy[o.worker_id] || {};
        return {
          id: o.worker_id,
          full_name: w.full_name,
          worker_uid: w.worker_uid,
          nationality: w.nationality,
          is_ready: w.is_ready,
          completion_percent: w.completion_percent,
          status: o.status || 'Available',
          process_tracker: o.process_tracker || {},
        };
      });
      return Response.json({ ok: true, items });
    }

    // Supply: list referred workers
    if (action === 'listReferred') {
      const role = (user.agency_portal_role || '').toLowerCase();
      const type = agency.agency_type || 'Demand';
      if (role !== 'supply' && type !== 'Supply' && type !== 'Both') {
        return Response.json({ error: 'Not a supply partner' }, { status: 403 });
      }
      const closed = !!body.closed;
      const passports = await db.WorkerPassport.filter({ agency_name: agency.name }, { sort: '-created_date', limit: 100 });
      const items = passports.items || passports || [];
      const ids = items.map((w) => w.id);
      const offices = ids.length ? (await db.WorkerOffice.filter({ worker_id: { $in: ids } }, { limit: 200 })).items || [] : [];
      const officeBy = Object.fromEntries(offices.map((o) => [o.worker_id, o]));
      const filtered = items.filter((w) => {
        const st = officeBy[w.id]?.status || 'Available';
        return closed ? CLOSED.includes(st) : !CLOSED.includes(st);
      }).map((w) => ({
        id: w.id,
        full_name: w.full_name,
        worker_uid: w.worker_uid,
        nationality: w.nationality,
        is_ready: w.is_ready,
        completion_percent: w.completion_percent,
        status: officeBy[w.id]?.status || 'Available',
        process_tracker: officeBy[w.id]?.process_tracker || {},
      }));
      return Response.json({ ok: true, items: filtered });
    }

    // Demand actions below
    if ((user.agency_portal_role || '').toLowerCase() !== 'demand' && (agency.agency_type || 'Demand') === 'Supply') {
      return Response.json({ error: 'Supply-only agency cannot manage job orders' }, { status: 403 });
    }

    if (action === 'list') {
      const status = body.status;
      const query = { agency_id: agency.id };
      if (status) query.status = status;
      const page = await db.JobOrder.filter(query, { sort: '-created_date', limit: body.limit || 50 });
      return Response.json({ ok: true, agency, items: page.items || page || [] });
    }

    if (action === 'get') {
      if (!body.id) return Response.json({ error: 'id required' }, { status: 400 });
      const job = await db.JobOrder.get(body.id).catch(() => null);
      if (!job || job.agency_id !== agency.id) return Response.json({ error: 'Not found' }, { status: 404 });
      return Response.json({ ok: true, job, agency });
    }

    if (action === 'create') {
      const title = String(body.title || '').trim();
      if (!title) return Response.json({ error: 'Title is required' }, { status: 400 });
      const row = {
        title,
        agency_id: agency.id,
        agency_name: agency.name,
        status: body.status || 'Open',
        quantity: Number(body.quantity) > 0 ? Number(body.quantity) : 1,
      };
      for (const k of JOB_KEYS) {
        if (k === 'title' || k === 'status' || k === 'quantity') continue;
        if (body[k] !== undefined) row[k] = body[k];
      }
      const job = await db.JobOrder.create(row);
      return Response.json({ ok: true, job });
    }

    if (action === 'update') {
      if (!body.id) return Response.json({ error: 'id required' }, { status: 400 });
      const existing = await db.JobOrder.get(body.id).catch(() => null);
      if (!existing || existing.agency_id !== agency.id) return Response.json({ error: 'Not found' }, { status: 404 });
      const patch = {
        agency_id: agency.id,
        agency_name: agency.name,
      };
      for (const k of JOB_KEYS) {
        if (body[k] !== undefined) patch[k] = body[k];
      }
      if (patch.title !== undefined) patch.title = String(patch.title).trim();
      const job = await db.JobOrder.update(body.id, patch);
      return Response.json({ ok: true, job });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
