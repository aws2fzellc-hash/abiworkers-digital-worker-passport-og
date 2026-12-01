// Required passport slots and option values mirror the applicant form.
const REQUIRED = ['applicant_source', 'location_type', 'passport_file', 'passport_number', 'passport_expiry_date', 'full_name', 'nationality', 'date_of_birth', 'marital_status', 'home_address', 'english_level', 'education_level', 'health_status', 'mobile_number', 'emergency_name', 'emergency_mobile', 'preferred_positions', 'profile_picture', 'full_body_picture', 'intro_video_file', 'consent_accepted'];
const OPTIONS = {
  applicant_source: ['Direct Applicant', 'Partner Agency', 'Agent Referral', 'Employee Referral', 'Website', 'Facebook', 'TikTok', 'Walk-In'],
  location_type: ['Inside UAE', 'Outside UAE'],
  marital_status: ['Single', 'Married', 'Separated', 'Divorced', 'Widowed'],
  english_level: ['Basic', 'Intermediate', 'Fluent'],
  education_level: ['Vocational', 'High School Undergraduate', 'High School Graduate', 'College Undergraduate', 'College Level', 'College Graduate'],
  health_status: ['Excellent', 'Good', 'Fair', 'Medical Condition'],
};
const text = (v) => typeof v === 'string' ? v.trim() : '';
const present = (key, p) => key === 'intro_video_file' ? Boolean(text(p.intro_video_file) || text(p.intro_video_link))
  : key === 'consent_accepted' ? p[key] === true : key === 'preferred_positions' ? Array.isArray(p[key]) && p[key].some(text) : Boolean(text(p[key]));
const date = (v) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(v);
  return Number.isFinite(+d) && d.toISOString().slice(0, 10) === v ? d : null;
};
const addMonths = (d, months) => {
  const result = new Date(d);
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const last = new Date(result);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  result.setUTCDate(Math.min(d.getUTCDate(), last.getUTCDate()));
  return result;
};

export function evaluateReadiness(p, documentsVerified, now = new Date()) {
  const today = date(new Date(+now + 4 * 3600000).toISOString().slice(0, 10));
  const expiry = date(text(p.passport_expiry_date));
  const dob = date(text(p.date_of_birth));
  const age = dob && (today.getUTCFullYear() - dob.getUTCFullYear() - Number(today.toISOString().slice(5, 10) < dob.toISOString().slice(5, 10)));
  const rules = {
    passport_number: [/^[a-z0-9]{6,}$/i.test(text(p.passport_number)), 'Enter at least 6 letters or numbers, without spaces or symbols.'],
    passport_expiry_date: [expiry && expiry >= addMonths(today, 6), 'Enter a valid date at least 6 months from today.'],
    date_of_birth: [dob && age >= 18 && age <= 65, 'Enter a valid date of birth. Applicants must be 18 to 65 years old.'],
    full_name: [/\p{L}/u.test(text(p.full_name)) && text(p.full_name).split(/\s+/).filter((part) => /\p{L}/u.test(part)).length >= 2, 'Enter both your first and last name.'],
    mobile_number: [text(p.mobile_number).replace(/\D/g, '').length >= 7, 'Enter a mobile number with at least 7 digits.'],
    home_address: [text(p.home_address).length >= 8, 'Enter at least 8 characters.'],
  };
  for (const [key, options] of Object.entries(OPTIONS)) rules[key] = [options.includes(p[key]), 'Choose one of the listed options.'];
  const missing = REQUIRED.filter((key) => !present(key, p));
  const errors = Object.fromEntries(Object.entries(rules).filter(([key, [ok]]) => !ok && p[key] != null && p[key] !== '').map(([key, [, message]]) => [key, message]));
  const percent = Math.round(((REQUIRED.length - missing.length) / REQUIRED.length) * 100);
  const status = missing.length || Object.keys(errors).length ? 'INCOMPLETE'
    : documentsVerified === true && p.ocr_passed === true ? 'READY' : 'PENDING';
  return { percent, status, missing, errors };
}