import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const APP_URL = 'https://apply.abiworkers.ae';

function hasText(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

function missingFromPassport(p) {
  const missing = [];
  if (!hasText(p.full_name)) missing.push('Full name');
  if (!hasText(p.nationality)) missing.push('Nationality');
  if (!hasText(p.date_of_birth)) missing.push('Date of birth');
  if (!hasText(p.passport_number)) missing.push('Passport number');
  if (!hasText(p.passport_expiry_date)) missing.push('Passport expiry date');
  if (!hasText(p.passport_file)) missing.push('Passport photo page');
  if (!hasText(p.profile_picture)) missing.push('Profile picture');
  if (!hasText(p.full_body_picture)) missing.push('Full body picture');
  if (!hasText(p.mobile_number)) missing.push('Mobile number');
  if (!p.consent_accepted) missing.push('Declaration & digital consent');
  const positions = Array.isArray(p.preferred_positions) ? p.preferred_positions.filter(hasText) : [];
  if (!positions.length) missing.push('Preferred positions');
  if (!hasText(p.intro_video_file) && !hasText(p.intro_video_link)) missing.push('Introduction video');
  return missing;
}

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const d = new Date(String(dateStr).slice(0, 10) + 'T12:00:00Z');
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const target = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return Math.round((target - today) / 86400000);
}

function expiringItems(p, office, withinDays = 60) {
  const items = [];
  const check = (label, dateStr) => {
    const days = daysUntil(dateStr);
    if (days === null) return;
    if (days < 0) items.push(`${label} expired ${Math.abs(days)} day(s) ago`);
    else if (days <= withinDays) items.push(`${label} expires in ${days} day(s) (${String(dateStr).slice(0, 10)})`);
  };
  check('Passport', p.passport_expiry_date);
  check('Labour card', p.labour_expiry_date);
  check('Insurance', p.insurance_expiry_date);
  check('Visa (office)', office?.visa_expiry_date);
  return items;
}

async function sendOne(base44, passport, office, opts = {}) {
  if (!passport?.email) return { id: passport?.id, skipped: 'no email' };

  const missing = missingFromPassport(passport);
  const expiring = expiringItems(passport, office, opts.expiry_days ?? 60);
  const infoRequest = hasText(office?.info_request) ? office.info_request.trim() : '';
  const needsVerify = office && office.documents_verified !== true && missing.length === 0;

  if (!opts.force && missing.length === 0 && expiring.length === 0 && !infoRequest && !needsVerify) {
    return { id: passport.id, skipped: 'nothing to remind' };
  }

  const name = (passport.full_name || 'Applicant').toUpperCase();
  const lines = [];
  if (infoRequest) lines.push(`<p><strong>Message from Abiworkers:</strong><br/>${infoRequest.replace(/\n/g, '<br/>')}</p>`);
  if (missing.length) {
    lines.push(`<p>Please complete these missing items on your profile:</p><ul>${missing.map((m) => `<li>${m}</li>`).join('')}</ul>`);
  }
  if (expiring.length) {
    lines.push(`<p>Please update or renew these documents:</p><ul>${expiring.map((m) => `<li>${m}</li>`).join('')}</ul>`);
  }
  if (needsVerify) {
    lines.push('<p>Your profile looks complete. Our team still needs to verify your documents. You do not need to resubmit unless we ask.</p>');
  }
  lines.push(`<p>Log in to update your documents: <a href="${APP_URL}">${APP_URL}</a></p>`);

  const html = `
    <div style="font-family: system-ui, sans-serif; max-width: 560px; line-height: 1.5; color: #1a1a1a;">
      <p>Dear ${name},</p>
      <p>This is a reminder about your Abiworkers application documents.</p>
      ${lines.join('\n')}
      <p style="color: #666; font-size: 13px; margin-top: 32px;">— Abiworkers</p>
    </div>`;
  const text = `Dear ${name},\n\nDocument reminder from Abiworkers.\n${missing.length ? `Missing: ${missing.join(', ')}\n` : ''}${expiring.length ? `Expiring: ${expiring.join(', ')}\n` : ''}${infoRequest ? `Message: ${infoRequest}\n` : ''}\nUpdate at ${APP_URL}\n\n— Abiworkers`;

  await base44.asServiceRole.integrations.Core.SendEmail({
    to: passport.email,
    subject: '[Abiworkers] Document reminder — please update your application',
    html,
    text,
    from_name: 'Abiworkers',
  });

  return {
    id: passport.id,
    email: passport.email,
    sent: true,
    missing_count: missing.length,
    expiring_count: expiring.length,
  };
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const db = base44.asServiceRole.entities;
    const expiry_days = Number(body.expiry_days) > 0 ? Number(body.expiry_days) : 60;
    const force = body.force === true;

    // Single worker
    if (body.worker_id) {
      const passport = await db.WorkerPassport.get(body.worker_id).catch(() => null);
      if (!passport) return Response.json({ error: 'Worker not found' }, { status: 404 });
      const offices = await db.WorkerOffice.filter({ worker_id: passport.id });
      const office = offices.items?.[0] || offices[0] || null;
      const result = await sendOne(base44, passport, office, { expiry_days, force });
      return Response.json({ ok: true, results: [result] });
    }

    // Batch: incomplete profiles and/or expiring documents
    const mode = body.mode || 'incomplete'; // incomplete | expiring | both
    const limit = Math.min(Number(body.limit) || 30, 50);
    const page = await db.WorkerPassport.filter(
      mode === 'expiring' ? {} : { is_ready: false },
      { sort: '-updated_date', limit },
    );
    const workers = page.items || page || [];
    const results = [];

    for (const passport of workers) {
      const offices = await db.WorkerOffice.filter({ worker_id: passport.id });
      const office = offices.items?.[0] || offices[0] || null;
      const missing = missingFromPassport(passport);
      const expiring = expiringItems(passport, office, expiry_days);

      if (mode === 'incomplete' && missing.length === 0 && !hasText(office?.info_request)) continue;
      if (mode === 'expiring' && expiring.length === 0) continue;
      if (mode === 'both' && missing.length === 0 && expiring.length === 0 && !hasText(office?.info_request)) continue;

      try {
        results.push(await sendOne(base44, passport, office, { expiry_days, force: true }));
      } catch (e) {
        results.push({ id: passport.id, error: e.message });
      }
    }

    return Response.json({
      ok: true,
      scanned: workers.length,
      sent: results.filter((r) => r.sent).length,
      results,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
