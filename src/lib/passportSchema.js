import { differenceInYears, format } from 'date-fns';

export const SKILLS = ['Cooking', 'Babysitting', 'Tutoring', 'Driving', 'Swimming', 'Crafting', 'Ironing', 'Washing', 'Cleaning', 'Elderly Care', 'Caregiving', 'Pet Care', 'Gardening', 'Hospitality'];
export const SKILL_LEVELS = ['No Experience', 'Basic', 'Intermediate', 'Expert'];
export const STATUSES = ['Available', 'Under Review', 'Selected', 'Hired', 'Deployed', 'Rejected', 'Cancelled', 'Back Out', 'Resigned'];
export const PREFERRED_POSITIONS = ['Housemaid', 'Nanny', 'Cook', 'Driver', 'Caregiver', 'Elderly Care', 'Cleaner', 'Gardener', 'Tutor'];
export const LIVING_ARRANGEMENTS = ['Live-in', 'Live-out', 'Either'];
export const APPLICANT_SOURCES = ['Direct Applicant', 'Partner Agency', 'Agent Referral', 'Employee Referral', 'Website', 'Facebook', 'TikTok', 'Walk-In'];
export const EMIRATES = ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'];
const LEVELS = ['Basic', 'Intermediate', 'Fluent'];
const MED = ['Pending', 'Passed', 'Failed'];
const YN = ['Yes', 'No'];

// IF/THEN helpers: a field is only shown when its condition is true.
export const insideUAE = (d) => d.location_type === 'Inside UAE';
const viaPartner = (d) => ['Partner Agency', 'Agent Referral'].includes(d.applicant_source);
const fromAgent = (d) => d.applicant_source === 'Agent Referral';
const namedReferrer = (d) => ['Agent Referral', 'Employee Referral'].includes(d.applicant_source);
const hasChildren = (d) => Number(d.number_of_children) > 0;
const hasTattoo = (d) => d.visible_tattoo === 'Yes' || d.hidden_tattoo === 'Yes';
const needsChildrenCount = (d) => !!d.marital_status && d.marital_status !== 'Single';
// UAE-only documents show for applicants inside the UAE, or when something is already on file.
const uaeOr = (...keys) => (d) => insideUAE(d) || keys.some((k) => filled(d[k]));
const hasEid = uaeOr('emirates_id_file', 'emirates_id_number');
const hasLabour = uaeOr('labour_card_file', 'labour_id', 'labour_documents_file');
const hasInsurance = uaeOr('insurance_card_file', 'insurance_id');

export const ageFrom = (dob) => {
  if (!dob) return '';
  const a = differenceInYears(new Date(), new Date(dob));
  return Number.isFinite(a) ? a : '';
};
const SALARY_KEYS = ['basic_salary', 'accommodation', 'transportation', 'phone_allowance', 'ticket_allowance', 'other_allowance'];
export const totalSalary = (d) => SALARY_KEYS.reduce((s, k) => s + (Number(d[k]) || 0), 0);

const f = (key, label, type = 'text', extra = {}) => ({ key, label, type, ...extra });
const sel = (key, label, options, extra = {}) => f(key, label, 'select', { options, ...extra });
const req = { required: true };

// Fields with `tile` are upload cards that read the document; `custom` fields are drawn by their own component.
export const SECTIONS = [
  { id: 'referral', title: 'Referral information', blurb: 'How you found Abiworkers and where you are now.', fields: [
    sel('applicant_source', 'How did you find us?', APPLICANT_SOURCES, req),
    sel('location_type', 'Where are you now?', ['Inside UAE', 'Outside UAE'], req),
    sel('visa_status', 'Visa status', ['Transferable Visa', 'Cancelled Visa', 'Own Visa With NOC', 'Visit Visa', 'Tourist Visa'], { showIf: insideUAE }),
    f('visa_reference_number', 'Visa reference number', 'text', { showIf: insideUAE }),
    f('agency_name', 'Agency', 'agency', { showIf: viaPartner }),
    f('agency_id', 'Agency ID', 'computed', { showIf: viaPartner, compute: (d) => d.agency_id || '' }),
    f('agency_location', 'Agency location', 'text', { showIf: viaPartner }),
    f('agent_id', 'Agent ID', 'text', { showIf: fromAgent }),
    f('referrer_name', 'Referrer name', 'text', { showIf: namedReferrer }),
  ] },
  { id: 'preferences', title: 'Work preferences', blurb: 'Tell us the work you want.', fields: [
    f('preferred_positions', 'Preferred positions', 'multi', { options: PREFERRED_POSITIONS, required: true }),
    f('preferred_location', 'Preferred country', 'country'),
    f('preferred_emirates', 'Preferred emirate', 'multi', { options: EMIRATES, showIf: (d) => d.preferred_location === 'United Arab Emirates' }),
    f('expected_salary', 'Expected monthly salary (AED)', 'number'),
    sel('living_arrangement', 'Living arrangement', LIVING_ARRANGEMENTS),
    sel('preferred_day_off', 'Preferred day off', ['Friday', 'Saturday', 'Sunday', 'Any Day']),
    f('preference_notes', 'Other preferences', 'textarea'),
  ] },
  { id: 'passport', title: 'Upload passport', blurb: 'Take a clear photo of the page with your picture, in good light. We read the details and fill in the form for you.', fields: [
    f('passport_file', 'Passport photo page', 'file', { required: true, tile: { kind: 'passport', hint: 'The page with your photo' } }),
    f('passport_number', 'Passport number', 'text', req),
    f('passport_place_of_issue', 'Place of issue'),
    f('passport_date_issued', 'Date issued', 'date'),
    f('passport_expiry_date', 'Expiry date', 'date', req),
  ] },
  { id: 'otherDocs', title: 'Other documents', blurb: 'Optional. Add what you have and skip the rest.', fields: [
    f('cv_file', 'CV or resume', 'file', { tile: { kind: 'cv', hint: 'We add your work history and education for you', fillOnly: true } }),
    f('visa_file', 'UAE visa', 'file', { showIf: uaeOr('visa_file'), tile: { kind: 'visa', hint: 'Your visa page or e-visa' } }),
    f('emirates_id_file', 'Emirates ID', 'file', { showIf: hasEid, tile: { kind: 'emirates_id', hint: 'The front of your Emirates ID' } }),
    f('labour_card_file', 'Labour card', 'file', { showIf: hasLabour, tile: { kind: 'labour_card', hint: 'Only if you have a UAE labour card' } }),
    f('insurance_card_file', 'Health insurance card', 'file', { showIf: hasInsurance, tile: { kind: 'insurance_card', hint: 'Only if you have health insurance' } }),
    f('emirates_id_number', 'Emirates ID number', 'text', { showIf: hasEid }),
    f('labour_id', 'Labour ID', 'text', { showIf: hasLabour }),
    f('labour_issue_date', 'Labour issue date', 'date', { showIf: hasLabour }),
    f('labour_expiry_date', 'Labour expiry date', 'date', { showIf: hasLabour }),
    f('labour_documents_file', 'Labour documents', 'file', { showIf: hasLabour }),
    f('insurance_id', 'Insurance ID', 'text', { showIf: hasInsurance }),
    f('insurance_effectivity_date', 'Insurance effectivity date', 'date', { showIf: hasInsurance }),
    f('insurance_expiry_date', 'Insurance expiry date', 'date', { showIf: hasInsurance }),
    f('documents', 'More documents', 'list', { addLabel: 'Add another document', item: [
      f('name', 'Document name'), f('expiry_date', 'Expiry date', 'date'), f('file', 'Upload file', 'file'),
    ] }),
  ] },
  { id: 'experience', title: 'Work experience', blurb: 'Add every job you have held, newest first. If you uploaded a CV, check what we filled in.', fields: [
    f('work_experience', 'Experience records', 'list', { addLabel: 'Add experience', item: [
      f('position', 'Position'), f('country', 'Country', 'country'), f('employer', 'Employer'),
      f('months', 'Period in months', 'number'), f('main_duties', 'Main duties', 'textarea'),
    ] }),
  ] },
  { id: 'personal', title: 'Personal information', blurb: 'Mostly filled from your passport. Check it is correct and add the rest.', fields: [
    f('full_name', 'Full name', 'text', req), f('nationality', 'Nationality', 'country', req), f('religion', 'Religion'),
    f('date_of_birth', 'Date of birth', 'date', req),
    f('age', 'Age', 'computed', { compute: (d) => ageFrom(d.date_of_birth) }),
    f('place_of_birth', 'Place of birth'),
    sel('marital_status', 'Marital status', ['Single', 'Married', 'Separated', 'Divorced', 'Widowed'], req),
    f('number_of_children', 'Number of children', 'number', { showIf: needsChildrenCount }),
    f('children_ages', 'Age of each child', 'childAges', { showIf: hasChildren }),
    f('home_address', 'Home address', 'text', req), f('province', 'Province'), f('city', 'City'),
    f('current_uae_address', 'Current UAE address', 'text', { showIf: insideUAE }),
    f('height_cm', 'Height (cm)', 'number'), f('weight_kg', 'Weight (kg)', 'number'),
    f('complexion', 'Complexion'), f('body_build', 'Body build'),
    sel('english_level', 'English', LEVELS, req), sel('arabic_level', 'Arabic', ['None', ...LEVELS]),
  ] },
  { id: 'education', title: 'Education', blurb: 'Your highest level of schooling and certificates.', fields: [
    sel('education_level', 'Education level', ['Vocational', 'High School Undergraduate', 'High School Graduate', 'College Undergraduate', 'College Level', 'College Graduate'], req),
    f('school', 'School'), f('course', 'Course'),
    f('education', 'More education', 'list', { addLabel: 'Add more education', item: [
      f('school', 'School'), f('course', 'Course'), f('year_completed', 'Year completed'),
    ] }),
    f('certifications', 'Certifications', 'textarea'),
  ] },
  { id: 'skills', title: 'Work skills', blurb: 'Rate yourself honestly from 0 (no experience) to 3 (expert).', fields: [
    f('skills', 'Skills', 'rating'), f('other_skills', 'Other skills', 'textarea'),
  ] },
  { id: 'health', title: 'Health declaration', blurb: 'Declare your health history truthfully.', fields: [
    sel('health_status', 'Current health status', ['Excellent', 'Good', 'Fair', 'Medical Condition'], req),
    f('known_conditions', 'Known conditions', 'multi', { options: ['Diabetes', 'Hypertension', 'Asthma', 'Heart Disease', 'Kidney Disease', 'Epilepsy', 'Mental Health Condition', 'Other'], showIf: (d) => d.health_status === 'Medical Condition' }),
    f('childhood_history', 'Childhood history', 'multi', { options: ['BCG Vaccination', 'History of Pneumonia', 'History of TB', 'Lung Disease', 'Vitamin B6 Treatment', 'Vitamin B12 Treatment'] }),
    f('communicable_diseases', 'Communicable disease declaration', 'multi', { options: ['TB', 'Hepatitis B', 'Hepatitis C', 'HIV/AIDS'] }),
    sel('pregnancy_declaration', 'Pregnancy declaration', ['Not Pregnant', 'Pregnant', 'Not Applicable']),
    sel('drug_use_declaration', 'Drug use declaration', ['Never Used', 'Past Use', 'Current Use']),
    sel('smoking_status', 'Smoking status', ['Non-Smoker', 'Occasional Smoker', 'Regular Smoker']),
    sel('visible_tattoo', 'Visible tattoo', YN), sel('hidden_tattoo', 'Hidden tattoo', YN),
    f('tattoo_location', 'Tattoo location', 'text', { showIf: hasTattoo }), f('body_marks', 'Body marks'),
    f('family_medical_history', 'Family medical history', 'multi', { options: ['Anxiety', 'Depression', 'Bipolar', 'Schizophrenia', 'Diabetes', 'Hypertension', 'TB', 'Cancer', 'Genetic Conditions'] }),
    f('home_medical_file', 'Home country medical result', 'file'),
    f('uae_medical_file', 'UAE medical result', 'file', { showIf: insideUAE }),
  ] },
  { id: 'contact', title: 'Contact information', blurb: 'How we and your family can reach you.', fields: [
    f('mobile_number', 'Mobile number', 'text', req), f('family_contact_number', 'Family contact number'), f('email', 'Email'),
    f('facebook_account', 'Facebook account'), f('tiktok_account', 'TikTok account'), f('instagram_account', 'Instagram account'),
  ] },
  { id: 'emergency', title: 'Emergency contact', blurb: 'Someone we can call if anything happens.', fields: [
    f('emergency_name', 'Full name', 'text', req), f('emergency_relationship', 'Relationship'),
    f('emergency_telephone', 'Telephone number'), f('emergency_mobile', 'Mobile number', 'text', req),
    f('emergency_address', 'Address'), f('emergency_country', 'Country', 'country'),
  ] },
  { id: 'bank', title: 'Bank details', blurb: 'Phase 2. Filled by staff once the worker is hired, for payroll.', staffOnly: true, fields: [
    f('bank_name', 'Bank name'), f('bank_branch', 'Branch'), f('bank_account_number', 'Account number'), f('iban_number', 'IBAN number'),
  ] },
  { id: 'media', title: 'Photos and videos', blurb: 'Employers look at these first. Use good light and a plain background.', fields: [
    f('profile_picture', 'Profile picture', 'image', { required: true, tile: { image: true, hint: 'A clear photo of your face' } }),
    f('full_body_picture', 'Full body picture', 'image', { required: true, tile: { image: true, hint: 'Standing, full length' } }),
    f('intro_video_file', 'Introduction video', 'video', { ...req, custom: true }),
    f('intro_video_link', 'Introduction video link', 'text', { custom: true }),
  ] },
  { id: 'declaration', title: 'Declaration and digital consent', blurb: 'Read carefully. Signing acts as your electronic signature.', fields: [] },
];

export const CONSENTS = [
  'The information I have submitted is true and correct.',
  'I am submitting this information voluntarily.',
  'Abiworkers may process, verify, evaluate and store my information.',
  'Abiworkers may share my profile with authorized clients and authorized partner agencies for recruitment and employment purposes.',
  'My profile photos, videos and employment profile may appear on Abiworkers systems and its recruitment platforms.',
  'This submission acts as my electronic signature.',
];

export const OFFICE_SECTIONS = [
  { id: 'application', title: 'Application Status', fields: [
    sel('status', 'Status', STATUSES), f('remarks', 'Remarks', 'textarea'),
    f('info_request', 'Request missing information (shown to the applicant)', 'textarea'),
    f('documents_verified', 'Documents verified', 'switch'),
    f('approved', 'Profile approved', 'switch', { adminOnly: true }),
    f('sharing_authorized', 'Sharing authorized', 'switch', { adminOnly: true }),
  ] },
  { id: 'availability', title: 'Worker Availability', fields: [
    sel('availability_status', 'Availability', ['Available Now', 'Available From Date', 'Not Available']),
    f('available_from', 'Available From', 'date', { showIf: (d) => d.availability_status === 'Available From Date' }),
    f('availability_notes', 'Availability Notes', 'textarea'),
  ] },
  { id: 'medicalStatus', title: 'Medical Results', fields: [
    sel('home_medical_status', 'Home Country Medical', MED), sel('uae_medical_status', 'UAE Medical', MED),
  ] },
  { id: 'package', title: 'Employment Package', fields: [
    f('package_name', 'Package Name'), f('designation', 'Designation'), f('position', 'Position'), f('contract_period', 'Contract Period'),
  ] },
  { id: 'salary', title: 'Salary Details', fields: [
    f('basic_salary', 'Basic Salary', 'number'), f('accommodation', 'Accommodation', 'number'), f('transportation', 'Transportation', 'number'),
    f('phone_allowance', 'Phone Allowance', 'number'), f('ticket_allowance', 'Ticket Allowance', 'number'), f('other_allowance', 'Other Allowance', 'number'),
    f('total_salary', 'Total Salary', 'computed', { compute: totalSalary }),
  ] },
  { id: 'mol', title: 'MOL Details', fields: [f('mol_number', 'MOL Number')] },
  { id: 'visa', title: 'Visa Details', fields: [
    f('visa_type', 'Visa Type'), f('visa_issue_date', 'Visa Issue Date', 'date'), f('visa_expiry_date', 'Visa Expiry Date', 'date'),
    f('center_arrival_date', 'Center Arrival Date', 'date'), f('uae_entry_date', 'UAE Entry Date', 'date'),
  ] },
  { id: 'deployment', title: 'Deployment', fields: [
    f('deployment_owner', 'Responsible Staff'), f('travel_date', 'Travel Date', 'date'), f('flight_details', 'Flight Details'),
    f('deployment_date', 'Deployment Date', 'date'), f('arrival_confirmed', 'Arrival confirmed', 'switch'), f('deployment_notes', 'Deployment Notes', 'textarea'),
  ] },
];

export const filled = (v) => {
  if (Array.isArray(v)) return v.length > 0;
  if (v && typeof v === 'object') return Object.keys(v).length > 0;
  return v !== undefined && v !== null && v !== '';
};
export const hasIntroductionVideo = (p) => [p.intro_video_file, p.intro_video_link].some((value) => typeof value === 'string' && Boolean(value.trim()));
const hasText = (value) => typeof value === 'string' && Boolean(value.trim());
const fieldFilled = (field, p) => field.key === 'intro_video_file' ? hasIntroductionVideo(p)
  : field.key === 'preferred_positions' ? Array.isArray(p[field.key]) && p[field.key].some(hasText) : hasText(p[field.key]);
export const fieldVisible = (field, p) => !field.showIf || field.showIf(p);
const isDoc = (field) => field.type === 'file' || field.type === 'image' || field.type === 'video';

// A section with a condition stays hidden until it applies, unless it already holds data
// or the applicant chose to add it.
export function sectionVisible(section, p, revealed) {
  if (!section.showIf) return true;
  if (section.showIf(p)) return true;
  if (revealed && typeof revealed.has === 'function' && revealed.has(section.id)) return true;
  return section.fields.some((x) => filled(p[x.key]));
}

// Local progress uses the required fields; pool eligibility comes from the saved readiness status.
export function computeCompletion(p, office) {
  const sections = SECTIONS.filter((s) => sectionVisible(s, p));
  const required = sections.flatMap((s) => s.fields).filter((x) => x.required && fieldVisible(x, p));
  const missing = required.filter((x) => !fieldFilled(x, p));
  const missingDocuments = missing.filter(isDoc).map((x) => x.label);
  const missingRequirements = missing.filter((x) => !isDoc(x)).map((x) => x.label);
  if (!p.consent_accepted) missingRequirements.push('Declaration & digital consent');
  const total = required.length + 1;
  const done = total - missingDocuments.length - missingRequirements.length;
  const percent = Math.round((done / total) * 100);
  const isComplete = percent === 100 && p.readiness_status !== 'INCOMPLETE';
  return { percent, missingDocuments, missingRequirements, isComplete, isReady: isComplete && p.readiness_status === 'READY' && office?.documents_verified === true && p.ocr_passed === true, awaitingOcr: office?.documents_verified === true && p.ocr_passed !== true };
}

// A section still missing something the applicant must fill.
export const sectionBlocked = (section, p) => section.fields.some((x) => x.required && fieldVisible(x, p) && !fieldFilled(x, p));

export function sectionDone(section, p) {
  if (section.id === 'declaration') return !!p.consent_accepted;
  const required = section.fields.filter((x) => x.required && fieldVisible(x, p));
  if (required.length) return required.every((x) => fieldFilled(x, p));
  return section.fields.some((x) => filled(p[x.key]));
}

export const fieldLabelFor = (key) => {
  for (const s of SECTIONS) {
    const hit = s.fields.find((x) => x.key === key);
    if (hit) return hit.label;
  }
  return key;
};

// Every date the app shows is DD/MM/YYYY.
export const formatDate = (d) => {
  if (!d) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d));
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? String(d) : format(date, 'dd/MM/yyyy');
};

export function formatValue(field, data) {
  const v = data[field.key];
  if (field.type === 'computed') return String(field.compute(data) ?? '');
  if (isDoc(field)) return v ? 'On file' : '';
  if (field.type === 'switch') return v ? 'Yes' : 'No';
  if (field.type === 'date') return formatDate(v);
  if (Array.isArray(v)) return v.join(', ');
  return v === undefined || v === null ? '' : String(v);
}