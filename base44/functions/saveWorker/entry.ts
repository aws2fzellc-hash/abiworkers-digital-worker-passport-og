import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { evaluateReadiness } from './readiness.ts';
import { passportFiles, patchFiles, uploadedByOneOf } from '../../shared/fileOwnership.ts';

// The only writer of worker records. It checks who is saving, applies the change,
// recalculates completion, the Ready flag and the marketability score, and records history.

const PROFILE_KEYS = ['preferred_emirates', 'cv_file', 'visa_file', 'education', 'agency_id', 'applicant_source', 'referrer_name', 'agency_name', 'agent_id', 'agency_location', 'location_type', 'visa_status', 'visa_reference_number',
  'full_name', 'nationality', 'religion', 'date_of_birth', 'place_of_birth', 'marital_status', 'number_of_children', 'children_ages', 'home_address', 'province', 'city',
  'current_uae_address', 'height_cm', 'weight_kg', 'complexion', 'body_build', 'english_level', 'arabic_level', 'education_level', 'school', 'course', 'certifications',
  'work_experience', 'skills', 'other_skills', 'mobile_number', 'family_contact_number', 'email', 'facebook_account', 'tiktok_account', 'instagram_account',
  'health_status', 'known_conditions', 'childhood_history', 'communicable_diseases', 'pregnancy_declaration', 'drug_use_declaration', 'smoking_status',
  'visible_tattoo', 'hidden_tattoo', 'tattoo_location', 'body_marks', 'family_medical_history', 'home_medical_file', 'inbound_medical_file', 'uae_medical_file',
  'passport_file', 'passport_number', 'passport_place_of_issue', 'passport_date_issued', 'passport_expiry_date', 'labour_id', 'labour_issue_date', 'labour_expiry_date',
  'labour_card_file', 'labour_documents_file', 'emirates_id_number', 'emirates_id_file', 'insurance_id', 'insurance_effectivity_date', 'insurance_expiry_date',
  'insurance_card_file', 'bank_name', 'bank_branch', 'bank_account_number', 'iban_number', 'profile_picture', 'full_body_picture', 'intro_video_file', 'intro_video_link', 'documents',
  'emergency_name', 'emergency_relationship', 'emergency_telephone', 'emergency_mobile', 'emergency_address', 'emergency_country',
  'preferred_positions', 'preferred_location', 'expected_salary', 'living_arrangement', 'preferred_day_off', 'preference_notes'];

const OFFICE_KEYS = ['status', 'remarks', 'info_request', 'documents_verified', 'approved', 'sharing_authorized', 'availability_status', 'available_from',
  'availability_notes', 'home_medical_status', 'inbound_medical_status', 'uae_medical_status', 'package_name', 'designation', 'position', 'contract_period',
  'basic_salary', 'accommodation', 'transportation', 'phone_allowance', 'ticket_allowance', 'other_allowance', 'mol_number', 'visa_type', 'visa_issue_date',
  'visa_expiry_date', 'center_arrival_date', 'uae_entry_date',
  'deployment_owner', 'travel_date', 'flight_details', 'deployment_date', 'arrival_confirmed', 'deployment_notes',
  'process_tracker'];
const ADMIN_ONLY = ['approved', 'sharing_authorized'];
const PROTECTED_PATCH_KEYS = ['identity_id', 'worker_uid', 'owner_user_id', 'application_number', 'hr_code'];
const SOURCES = ['Facebook', 'TikTok', 'Agency', 'Direct', 'Referral'];
const SALARY_KEYS = ['basic_salary', 'accommodation', 'transportation', 'phone_allowance', 'ticket_allowance', 'other_allowance'];

const SOURCE_ATTRIBUTION = 'apply.abiworkers.ae';
const ENGLISH = { Basic: 4, Intermediate: 8, Fluent: 12 };
const ARABIC = { Basic: 3, Intermediate: 6, Fluent: 8 };
const EDUCATION = { 'High School Undergraduate': 3, 'High School Graduate': 5, Vocational: 6, 'College Undergraduate': 7, 'College Level': 8, 'College Graduate': 10 };

const filled = (v) => (Array.isArray(v) ? v.length > 0 : v && typeof v === 'object' ? Object.keys(v).length > 0 : v !== undefined && v !== null && v !== '');
const norm = (v) => (v === '' || v === undefined ? null : v);
const show = (key, v) => {
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (!filled(v)) return '';
  if (/(_file|_picture)$/.test(key)) return 'On file';
  if (Array.isArray(v)) return typeof v[0] === 'object' ? `${v.length} record(s)` : v.join(', ');
  if (typeof v === 'object') return Object.entries(v).filter(([, n]) => n > 0).map(([s, n]) => `${s} ${n}`).join(', ');
  return String(v).slice(0, 300);
};

// Staff-verified ratings replace the applicant's own rating for the same skill.
function marketability(p, o, verified) {
  const months = (p.work_experience || []).reduce((s, e) => s + (Number(e.months) || 0), 0);
  const skillSum = Object.values({ ...(p.skills || {}), ...verified }).reduce((s, n) => s + Math.max(0, Math.min(3, Number(n) || 0)), 0);
  const breakdown = {
    experience: Math.round(Math.min(months / 60, 1) * 30),
    skills: Math.round(Math.min(skillSum / 21, 1) * 25),
    languages: (ENGLISH[p.english_level] || 0) + (ARABIC[p.arabic_level] || 0),
    education: EDUCATION[p.education_level] || 0,
    extras: (p.location_type === 'Inside UAE' ? 5 : 0) + (p.intro_video_link ? 5 : 0) + (o.documents_verified ? 5 : 0),
  };
  return { total: Object.values(breakdown).reduce((s, n) => s + n, 0), breakdown };
}

// Next number in a running series: one more than the highest already issued with this prefix.
async function nextNumber(entity, field, prefix, pad) {
  const { items } = await entity.filter({ [field]: { $regex: `^${prefix}\\d{${pad}}$` } }, { sort: `-${field}`, limit: 1 });
  const last = items[0] ? Number(items[0][field].slice(prefix.length)) : 0;
  return prefix + String(last + 1).padStart(pad, '0');
}

// Application number restarts each day (UAE date); the worker ID never changes.
async function newIds(db) {
  const date = new Date(Date.now() + 4 * 3600000).toISOString().slice(0, 10);
  const [application_number, worker_uid] = await Promise.all([
    nextNumber(db.WorkerPassport, 'application_number', `APP-${date.replaceAll('-', '')}-`, 4),
    nextNumber(db.WorkerPassport, 'worker_uid', 'AW-', 6),
  ]);
  return { application_number, worker_uid, application_date: date };
}

const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const ULID_RANDOM_MAX = (1n << 80n) - 1n;
let lastIdentityTime = -1;
let lastIdentityRandom = 0n;

function newIdentityId() {
  const now = Date.now();
  if (now > lastIdentityTime || lastIdentityRandom === ULID_RANDOM_MAX) {
    lastIdentityTime = Math.max(now, lastIdentityTime + 1);
    lastIdentityRandom = 0n;
    for (const byte of crypto.getRandomValues(new Uint8Array(10))) {
      lastIdentityRandom = (lastIdentityRandom << 8n) | BigInt(byte);
    }
  } else {
    lastIdentityRandom += 1n;
  }
  let value = (BigInt(lastIdentityTime) << 80n) | lastIdentityRandom;
  let ulid = '';
  for (let i = 0; i < 26; i++) {
    ulid = CROCKFORD[Number(value & 31n)] + ulid;
    value >>= 5n;
  }
  return `AWK_${ulid}`;
}

async function unusedIdentityId(db) {
  // Collision check, not a cross-runtime atomic uniqueness constraint.
  for (let attempt = 0; attempt < 10; attempt++) {
    const identity_id = newIdentityId();
    const { items } = await db.WorkerPassport.filter({ identity_id }, { limit: 1 });
    if (items.length) continue;
    const aliases = await db.IdentityAlias.filter({ alias_id: identity_id }, { limit: 1 });
    if (!aliases.items.length) return identity_id;
  }
  throw new Error('Could not allocate an unused identity ID');
}

const EMPTY_IDENTITY = { $or: [{ identity_id: { $exists: false } }, { identity_id: null }, { identity_id: '' }] };

async function backfillIdentityIds(db) {
  let cursor;
  let updated = 0;
  do {
    const page = await db.WorkerPassport.filter(EMPTY_IDENTITY, { sort: 'created_date', limit: 50, ...(cursor ? { cursor } : {}) });
    for (let offset = 0; offset < page.items.length; offset += 5) {
      const results = await Promise.allSettled(page.items.slice(offset, offset + 5).map(async ({ id }) => {
        const identity_id = await unusedIdentityId(db);
        // Recheck at write time so another backfill cannot overwrite a newly assigned ID.
        return db.WorkerPassport.updateMany({ id, ...EMPTY_IDENTITY }, { $set: { identity_id } });
      }));
      for (const result of results) {
        if (result.status === 'rejected') throw result.reason;
        updated += result.value.updated;
      }
    }
    cursor = page.has_more ? page.next_cursor : null;
  } while (cursor);
  return updated;
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { action, worker_id } = body;
    const patch = body.patch && typeof body.patch === 'object' && !Array.isArray(body.patch) ? body.patch : {};
    const db = base44.asServiceRole.entities;
    const staff = user.role === 'admin';
    const fullAdmin = staff && user.staff_type === 'admin';
    for (const key of PROTECTED_PATCH_KEYS) delete patch[key];

    if (action === 'backfill_identity_ids') {
      if (!fullAdmin) return Response.json({ error: 'Forbidden' }, { status: 403 });
      return Response.json({ updated: await backfillIdentityIds(db) });
    }

    if (action === 'ensure') {
      if (staff) return Response.json({ error: 'Staff accounts do not have a worker passport' }, { status: 403 });
      const existing = await db.WorkerPassport.filter({ owner_user_id: user.id });
      if (existing.length) return Response.json({ passport: existing[0] });
      // Saved once, when the application is created: the site address used and where the applicant came from.
      const via = typeof body.applied_via === 'string' && /^[a-z0-9.-]{1,100}$/i.test(body.applied_via) ? body.applied_via.toLowerCase() : '';
      const source = SOURCES.includes(body.source) ? body.source : 'Direct';
      const fullName = user.full_name || '';
      const initial = evaluateReadiness({ full_name: fullName }, false);
      const ids = await newIds(db);
      const identity_id = await unusedIdentityId(db);
      const passport = await db.WorkerPassport.create({
        ...ids, identity_id, applied_via: via, source, owner_user_id: user.id, full_name: fullName, name_search: fullName.toLowerCase(),
        email: user.email, source_attribution: SOURCE_ATTRIBUTION, ocr_passed: false, completion_percent: initial.percent, readiness_status: initial.status, is_ready: false, marketability_score: 0,
      });
      await db.WorkerOffice.create({ worker_id: passport.id, applicant_user_id: user.id, status: 'Available', documents_verified: false });
      return Response.json({ passport });
    }

    // 'assess' saves nothing itself: it recalculates the score after a new skills assessment.
    if (!['profile', 'office', 'assess'].includes(action)) return Response.json({ error: 'Unknown action' }, { status: 400 });
    if (!worker_id) return Response.json({ error: 'worker_id is required' }, { status: 400 });
    if (JSON.stringify(patch).length > 200000) return Response.json({ error: 'Too much data in one save' }, { status: 400 });

    const passport = await db.WorkerPassport.get(worker_id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!passport) return Response.json({ error: 'Worker not found' }, { status: 404 });
    const owner = passport.owner_user_id === user.id;
    if (action === 'profile' && !owner && !staff) return Response.json({ error: 'Forbidden' }, { status: 403 });
    if (action !== 'profile' && !staff) return Response.json({ error: 'Forbidden' }, { status: 403 });

    const office = (await db.WorkerOffice.filter({ worker_id }))[0] || null;
    const before = action === 'profile' ? passport : (office || {});
    const allowed = action === 'profile' ? PROFILE_KEYS : action === 'assess' ? [] : OFFICE_KEYS.filter((k) => fullAdmin || !ADMIN_ONLY.includes(k));
    const clean = {};
    for (const k of allowed) {
      if (k in patch && JSON.stringify(norm(before[k])) !== JSON.stringify(norm(patch[k]))) clean[k] = patch[k];
    }

    // Backend validation: only registered Supply or Both partners can be used for referral
    if (action === 'profile' && clean.agency_name) {
      const agencies = await db.Agency.filter({ name: clean.agency_name, agency_type: { $in: ['Supply', 'Both'] } }, { limit: 1 });
      const valid = (agencies.items || agencies || []).length > 0;
      if (!valid) {
        return Response.json({ error: 'Selected agency is not a registered Supply partner.', field_errors: { agency_name: 'Please select a registered partner agency.' } }, { status: 400 });
      }
    }

    if (action === 'profile') {
      // A new file reference must be one already on this record or an upload by the caller (or, for staff, the applicant).
      const known = new Set(passportFiles(passport));
      const uploaders = staff ? [user.id, passport.owner_user_id] : [user.id];
      const badFiles = Object.entries(patchFiles(clean))
        .filter(([, uris]) => uris.some((uri) => !known.has(uri) && !uploadedByOneOf(uri, uploaders)))
        .map(([key]) => key);
      if (badFiles.length) {
        return Response.json({ error: 'Upload the file again.', field_errors: Object.fromEntries(badFiles.map((key) => [key, 'Upload the file again.'])) }, { status: 400 });
      }
    }
    const verificationChanged = action === 'office' && 'documents_verified' in clean;
    if (verificationChanged) {
      if (typeof clean.documents_verified !== 'boolean') return Response.json({ error: 'Documents verified must be Yes or No.' }, { status: 400 });
      if (typeof patch.remarks !== 'string' || !patch.remarks.trim()) return Response.json({ error: 'Remarks: enter a reason for changing document verification.' }, { status: 400 });
      if (patch.remarks.trim() !== before.remarks) clean.remarks = patch.remarks.trim();
    }
    const changes = Object.keys(clean).map((k) => ({ field: k, from: show(k, before[k]), to: show(k, clean[k]) }));

    // Employee number is issued once, on hiring, and kept in a staff-only record the applicant cannot read.
    // HR code is the code of the staff member who verifies the documents.
    const issued = {};
    let employeeNumber = null;
    if (action === 'office' && clean.status === 'Hired' && !(await db.WorkerEmployment.filter({ worker_id })).length) {
      employeeNumber = await nextNumber(db.WorkerEmployment, 'employee_number', 'EMP-', 6);
      changes.push({ field: 'employee_number', from: '', to: employeeNumber });
    }
    if (action === 'office' && clean.documents_verified === true) {
      let code = user.hr_code;
      if (!code) {
        const used = (await db.User.list()).map((u) => Number(String(u.hr_code || '').slice(2)) || 0);
        code = 'HR' + String(Math.max(0, ...used) + 1).padStart(3, '0');
        await db.User.update(user.id, { hr_code: code });
      }
      if (code !== passport.hr_code) issued.hr_code = code;
    }
    for (const k of Object.keys(issued)) changes.push({ field: k, from: passport[k] || '', to: issued[k] });

    const p = action === 'profile' ? { ...passport, ...clean } : passport;
    const signing = action === 'profile' && patch.consent_accepted === true && !passport.consent_accepted;
    if (signing && !owner) return Response.json({ error: 'Only the applicant can sign the declaration' }, { status: 403 });
    const o = { documents_verified: false, ...office, ...(action === 'office' ? clean : {}) };
    const { percent, status, missing, errors } = evaluateReadiness(signing ? { ...p, consent_accepted: true } : p, o.documents_verified);
    if (action === 'profile') {
      const fieldErrors = signing
        ? { ...Object.fromEntries(missing.map((key) => [key, 'This field is required.'])), ...errors }
        : Object.fromEntries(Object.entries(errors).filter(([key]) => key in patch));
      if (Object.keys(fieldErrors).length) return Response.json({ error: 'Correct the indicated fields before saving.', field_errors: fieldErrors }, { status: 400 });
    }
    if (signing) {
      Object.assign(clean, { consent_accepted: true, consent_name: p.full_name, consent_timestamp: new Date().toISOString() });
      Object.assign(p, clean);
      changes.push({ field: 'consent_accepted', from: 'No', to: 'Yes' });
    }
    const officeFields = action === 'office' ? { ...clean, total_salary: SALARY_KEYS.reduce((s, k) => s + (Number(o[k]) || 0), 0) } : null;
    if (officeFields && (verificationChanged || clean.approved === true)) Object.assign(officeFields, { approved_by: user.email, approved_date: new Date().toISOString() });
    const assessment = (await db.SkillAssessment.filter({ worker_id }, { sort: '-created_date', limit: 1 })).items[0];
    const score = marketability(p, o, assessment?.skills || {});
    if (action === 'assess' && score.total !== (passport.marketability_score ?? 0)) {
      changes.push({ field: 'marketability_score', from: String(passport.marketability_score ?? 0), to: String(score.total) });
    }
    const index = {
      completion_percent: percent, readiness_status: status, is_ready: status === 'READY', name_search: (p.full_name || '').toLowerCase(),
      marketability_score: score.total, marketability_breakdown: score.breakdown,
      ...(o.availability_status ? { availability_status: o.availability_status } : {}),
    };

    const identityCopy = passport.identity_id ? { identity_id: passport.identity_id } : {};
    await db.WorkerPassport.update(worker_id, { ...(action === 'profile' ? clean : {}), ...issued, ...index });
    if (employeeNumber) await db.WorkerEmployment.create({ worker_id, employee_number: employeeNumber, ...identityCopy });
    if (office && officeFields) await db.WorkerOffice.update(office.id, officeFields);
    if (!office && action !== 'assess') await db.WorkerOffice.create({ status: 'Available', documents_verified: false, ...officeFields, worker_id, applicant_user_id: passport.owner_user_id });
    if (changes.length) {
      await db.ChangeLog.create({
        ...identityCopy,
        worker_id, worker_name: p.full_name || '', area: action === 'profile' ? 'Profile' : 'Office record', changes,
        actor_name: user.full_name || user.email, actor_email: user.email, actor_role: staff ? (fullAdmin ? 'Admin' : 'Recruiter') : 'Applicant',
      });
    }
    return Response.json({ passport: { ...p, ...issued, ...index }, changed: changes.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}