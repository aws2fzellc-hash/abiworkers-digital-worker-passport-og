import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Applicant-facing: list open offers and accept/decline them.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role === 'admin') return Response.json({ error: 'Staff use the console for offers' }, { status: 403 });

    const db = base44.asServiceRole.entities;
    const passports = await db.WorkerPassport.filter({ owner_user_id: user.id }, { limit: 5 });
    const passport = passports.items?.[0] || passports[0];
    if (!passport) return Response.json({ offers: [] });

    const body = await req.json().catch(() => ({}));
    const { action, candidate_id } = body;

    // Accept or decline an offer
    if (action === 'respond') {
      if (!candidate_id || !['Offer Accepted', 'Offer Declined'].includes(body.status)) {
        return Response.json({ error: 'candidate_id and status (Offer Accepted | Offer Declined) required' }, { status: 400 });
      }
      const candidate = await db.JobCandidate.get(candidate_id).catch(() => null);
      if (!candidate || candidate.worker_id !== passport.id) {
        return Response.json({ error: 'Offer not found' }, { status: 404 });
      }
      if (candidate.status !== 'Offer Made') {
        return Response.json({ error: 'This offer is no longer open' }, { status: 400 });
      }

      await db.JobCandidate.update(candidate_id, { status: body.status });

      const job = await db.JobOrder.get(candidate.job_order_id).catch(() => null);
      await db.CandidateEvent.create({
        job_order_id: candidate.job_order_id,
        job_title: job?.title || '',
        agency_name: job?.agency_name || '',
        worker_id: passport.id,
        worker_name: passport.full_name || '',
        from_status: 'Offer Made',
        to_status: body.status,
        actor_name: passport.full_name || user.email,
      });

      if (body.status === 'Offer Accepted') {
        const offices = await db.WorkerOffice.filter({ worker_id: passport.id });
        const office = offices.items?.[0] || offices[0];
        if (office && !['Hired', 'Deployed'].includes(office.status)) {
          // Use the same hire path semantics as staff: mark Hired via office update
          await db.WorkerOffice.update(office.id, { status: 'Hired' });
        }
      }

      // Confirm to the applicant by email
      if (passport.email) {
        try {
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: passport.email,
            subject: `[Abiworkers] Offer ${body.status === 'Offer Accepted' ? 'accepted' : 'declined'}`,
            html: `<p>Dear ${(passport.full_name || 'Applicant').toUpperCase()},</p><p>You have <strong>${body.status === 'Offer Accepted' ? 'accepted' : 'declined'}</strong> the offer${job?.title ? ` for <strong>${job.title}</strong>` : ''}.</p><p>— Abiworkers</p>`,
            text: `You have ${body.status === 'Offer Accepted' ? 'accepted' : 'declined'} the offer${job?.title ? ` for ${job.title}` : ''}.`,
            from_name: 'Abiworkers',
          });
        } catch (_) { /* non-fatal */ }
      }

      return Response.json({ ok: true, status: body.status });
    }

    // Default: list open offers (and recent responses)
    const candidates = await db.JobCandidate.filter(
      { worker_id: passport.id, status: { $in: ['Offer Made', 'Offer Accepted', 'Offer Declined'] } },
      { sort: '-updated_date', limit: 20 },
    );
    const items = candidates.items || candidates || [];
    const offers = [];
    for (const c of items) {
      const job = await db.JobOrder.get(c.job_order_id).catch(() => null);
      offers.push({
        id: c.id,
        status: c.status,
        offer_salary: c.offer_salary,
        offer_date: c.offer_date,
        offer_notes: c.offer_notes,
        job_title: job?.title || 'Job offer',
        agency_name: job?.agency_name || '',
        position: job?.position || '',
        salary_offered: job?.salary_offered,
      });
    }
    return Response.json({ offers });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
