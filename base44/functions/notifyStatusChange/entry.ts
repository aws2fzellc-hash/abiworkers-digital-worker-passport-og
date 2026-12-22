import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Sends a transactional email when a worker's status changes (global or on a job order).
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const { worker_id, to_status, from_status, job_title, offer_salary, note } = body;
    if (!worker_id || !to_status) return Response.json({ error: 'worker_id and to_status required' }, { status: 400 });

    const db = base44.asServiceRole.entities;
    const passport = await db.WorkerPassport.get(worker_id).catch(() => null);
    if (!passport?.email) return Response.json({ ok: true, skipped: 'no email' });

    const name = (passport.full_name || 'Applicant').toUpperCase();
    const subjectMap = {
      'Under Review': 'Your application is under review',
      Rejected: 'Update on your Abiworkers application',
      Selected: 'You have been selected',
      Hired: 'Congratulations — you have been hired',
      Deployed: 'You have been deployed',
      'Interview Requested': 'Interview requested',
      'Interview Scheduled': 'Your interview has been scheduled',
      'Offer Made': 'You have received a job offer',
      'Offer Accepted': 'Offer accepted — confirmation',
      'Offer Declined': 'Offer response recorded',
    };
    const subject = subjectMap[to_status] || `Application status update: ${to_status}`;

    let detail = `Your application status is now: <strong>${to_status}</strong>.`;
    if (from_status) detail = `Status changed from <strong>${from_status}</strong> to <strong>${to_status}</strong>.`;
    if (job_title) detail += `<br/>Job order: <strong>${job_title}</strong>`;
    if (to_status === 'Offer Made' && offer_salary) detail += `<br/>Monthly salary offered: <strong>AED ${Number(offer_salary).toLocaleString('en')}</strong>`;
    if (note) detail += `<br/><br/>Note: ${note}`;
    if (to_status === 'Offer Made') {
      detail += `<br/><br/>Please log in to <a href="https://apply.abiworkers.ae">apply.abiworkers.ae</a> to Accept or Decline this offer.`;
    }

    const html = `
      <div style="font-family: system-ui, sans-serif; max-width: 560px; line-height: 1.5; color: #1a1a1a;">
        <p>Dear ${name},</p>
        <p>${detail}</p>
        <p style="margin-top: 24px;">If you have questions, reply to this email or contact Abiworkers support.</p>
        <p style="color: #666; font-size: 13px; margin-top: 32px;">— Abiworkers</p>
      </div>
    `;
    const text = `Dear ${name},\n\nYour application status is now: ${to_status}.${job_title ? ` Job order: ${job_title}.` : ''}${to_status === 'Offer Made' ? ' Log in to apply.abiworkers.ae to accept or decline.' : ''}\n\n— Abiworkers`;

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: passport.email,
      subject: `[Abiworkers] ${subject}`,
      html,
      text,
      from_name: 'Abiworkers',
    });

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
