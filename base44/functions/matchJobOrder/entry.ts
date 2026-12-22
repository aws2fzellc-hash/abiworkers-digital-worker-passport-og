import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Ranks ready workers against one job order. Staff only.
const LEVELS = ['Basic', 'Intermediate', 'Fluent'];
const TAKEN = ['Hired', 'Deployed'];
const CLOSED = ['Rejected', 'Back Out', 'Cancelled', 'Resigned'];
const same = (a, b) => String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();

// Staff-verified ratings replace the applicant's own rating for the same skill.
function score(job, w, verified) {
  const jobs = w.work_experience || [];
  const months = jobs.reduce((s, e) => s + (Number(e.months) || 0), 0);
  const skills = job.required_skills || [];
  const rated = { ...(w.skills || {}), ...verified };
  const skillSum = skills.reduce((s, k) => s + Math.max(0, Math.min(3, Number(rated[k]) || 0)), 0);
  const skillsVerified = skills.length > 0 && skills.every((k) => k in verified);
  const needEnglish = LEVELS.indexOf(job.english_level) + 1;
  const parts = {
    position: !job.position || (w.preferred_positions || []).some((p) => same(p, job.position)) ? 25 : jobs.some((e) => same(e.position, job.position)) ? 15 : 0,
    skills: skills.length ? Math.round((25 * skillSum) / (skills.length * 3)) : 25,
    experience: job.min_experience_months > 0 ? Math.round(15 * Math.min(months / job.min_experience_months, 1)) : 15,
    english: needEnglish ? Math.round(10 * Math.min((LEVELS.indexOf(w.english_level) + 1) / needEnglish, 1)) : 10,
    salary: job.salary_offered > 0 && w.expected_salary > 0 ? Math.round(10 * Math.min(job.salary_offered / w.expected_salary, 1)) : 10,
    nationality: !job.nationality || same(job.nationality, w.nationality) ? 5 : 0,
    location: !job.location_type || job.location_type === w.location_type ? 5 : 0,
    arrangement: !job.living_arrangement || job.living_arrangement === 'Either' || w.living_arrangement === 'Either' || job.living_arrangement === w.living_arrangement ? 5 : 0,
  };
  return { parts, skillsVerified, total: Object.values(parts).reduce((s, n) => s + n, 0) };
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const { job_order_id } = await req.json().catch(() => ({}));
    if (!job_order_id) return Response.json({ error: 'job_order_id is required' }, { status: 400 });
    const job = await base44.entities.JobOrder.get(job_order_id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!job) return Response.json({ error: 'Job order not found' }, { status: 404 });

    // Latest skills assessment per worker.
    const verified = {};
    if ((job.required_skills || []).length) {
      let next;
      for (let i = 0; i < 10; i++) {
        const page = await base44.entities.SkillAssessment.filter({}, { sort: '-created_date', limit: 200, cursor: next });
        for (const a of page.items) verified[a.worker_id] ??= a.skills || {};
        if (!page.has_more) break;
        next = page.next_cursor;
      }
    }

    const ranked = [];
    let cursor;
    for (let i = 0; i < 5; i++) {
      const page = await base44.entities.WorkerPassport.filter(
        { is_ready: true, availability_status: { $ne: 'Not Available' } },
        { sort: '-marketability_score', limit: 200, cursor },
      );
      for (const w of page.items) ranked.push({ w, ...score(job, w, verified[w.id] || {}) });
      if (!page.has_more) break;
      cursor = page.next_cursor;
    }
    const considered = ranked.length;
    const top = ranked.sort((a, b) => b.total - a.total || (b.w.marketability_score || 0) - (a.w.marketability_score || 0)).slice(0, 60);

    const ids = top.map((m) => m.w.id);
    const offices = ids.length ? (await base44.entities.WorkerOffice.filter({ worker_id: { $in: ids } }, { limit: 100 })).items : [];
    const statusBy = Object.fromEntries(offices.map((o) => [o.worker_id, o.status]));

    // Workers reserved for another job order are held for it until the reservation expires.
    const held = ids.length ? (await base44.entities.JobCandidate.filter({ worker_id: { $in: ids }, status: 'Reserved', reserved_until: { $gte: new Date().toISOString().slice(0, 10) }, job_order_id: { $ne: job_order_id } }, { limit: 100 })).items : [];
    const reserved = new Set(held.map((c) => c.worker_id));

    const matches = top.filter((m) => {
      const st = statusBy[m.w.id];
      return !TAKEN.includes(st) && !CLOSED.includes(st) && !reserved.has(m.w.id);
    }).slice(0, 30).map(({ w, parts, total, skillsVerified }) => ({
      skills_verified: skillsVerified,
      id: w.id, full_name: w.full_name, worker_uid: w.worker_uid, nationality: w.nationality, date_of_birth: w.date_of_birth,
      location_type: w.location_type, profile_picture: w.profile_picture, expected_salary: w.expected_salary,
      preferred_positions: w.preferred_positions, living_arrangement: w.living_arrangement, availability_status: w.availability_status,
      marketability_score: w.marketability_score, status: statusBy[w.id] || 'Available', match: total, parts,
    }));
    return Response.json({ considered, matches });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
