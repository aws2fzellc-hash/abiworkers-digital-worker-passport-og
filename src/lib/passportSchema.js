import { differenceInYears, format } from 'date-fns';

export const SKILLS = ['Cooking', 'Babysitting', 'Tutoring', 'Driving', 'Swimming', 'Crafting', 'Ironing', 'Washing', 'Cleaning', 'Elderly Care', 'Caregiving', 'Pet Care', 'Gardening', 'Hospitality'];
export const SKILL_LEVELS = ['No Experience', 'Basic', 'Intermediate', 'Expert'];
export const STATUSES = ['Available', 'Selected', 'Hired', 'Deployed', 'Cancelled', 'Back Out', 'Resigned'];
export const PREFERRED_POSITIONS = ['Housemaid', 'Nanny', 'Cook', 'Driver', 'Caregiver', 'Elderly Care', 'Cleaner', 'Gardener', 'Tutor'];
export const LIVING_ARRANGEMENTS = ['Live-in', 'Live-out', 'Either'];
export const APPLICANT_SOURCES = ['Direct Applicant', 'Partner Agency', 'Agent Referral', 'Employee Referral', 'Website', 'Facebook', 'TikTok', 'Walk-In'];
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
    f('preferred_location', 'Preferred country or emirate'),
    f('expected_salary', 'Expected monthly salary (AED)', 'number'),
    sel('living_arrangement', 'Living arrangement', LIVING_ARRANGEMENTS),
    sel('preferred_day_off', 'Preferred day off', ['Friday', 'Saturday', 'Sunday', 'Any Day']),
    f('preference_notes', 'Other preferences', 'textarea'),
  ] },
  { id: 'experience', title: 'Work experience', blurb: 'Add every job you have held, newest first. Uploading your CV below can fill this for you.', fields: [
    f('work_experience', 'Experience records', 'list', { addLabel: 'Add experience', item: [
      f('position', 'Position'), f('country', 'Country', 'country'), f('employer', 'Employer'),
      f('months', 'Period in months', 'number'), f('main_duties', 'Main duties', 'textarea'),
    ] }),
  ] },
  { id: 'uploads', title: 'Document center', blurb: 'We read the details from your documents, so you type less in the sections below.', custom: true, fields: [
    f('passport_file', 'Passport photo page', 'file', req),
    f('cv_file', 'CV or resume', 'file'),
    f('visa_file', 'UAE visa', 'file', { showIf: insideUAE }),
    f('emirates_id_file', 'Emirates ID', 'file', { showIf: insideUAE }),
    f('labour_card_file', 'Labour card', 'file', { showIf: insideUAE }),
    f('insurance_card_file', 'Health insurance card', 'file', { showIf: insideUAE }),
    f('profile_picture', 'Profile picture', 'image', req),
    f('full_body_picture', 'Full body picture', 'image', req),
    f('intro_video_file', 'Introduction video', 'video'),
    f('intro_video_link', 'Introduction video link'),
  ] },
  { id: 'documents', title: 'Document repository', blurb: 'Any other certificates, clearances or IDs you want us to keep.', fields: [
    f('documents', 'Documents', 'list', { addLabel: 'Add document', item: [
      f('name', 'Document name'), f('expiry_date', 'Expiry date', 'date'), f('file', 'Upload file', 'file'),
    ] }),
  ] },
  { id: 'personal', title: 'Personal information', blurb: 'Your identity, family and home.', fields: [
    f('full_name', 'Full name', 'text', req), f('nationality', 'Nationality', 'text', req), f('religion', 'Religion'),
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
  { id: 'contact', title: 'Contact information', blurb: 'How we and your family can reach you.', fields: [
    f('mobile_number', 'Mobile number', 'text', req), f('family_contact_number', 'Family contact number'), f('email', 'Email'),
    f('facebook_account', 'Facebook account'), f('tiktok_account', 'TikTok account'), f('instagram_account', 'Instagram account'),
  ] },
  { id: 'education', title: 'Education', blurb: 'Tap to open. Your highest level of schooling and certificates.', collapsed: true, fields: [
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
  { id: 'health', title: 'Health and compliance', blurb: 'Declare your health history truthfully.', fields: [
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
  ] },
  { id: 'medical', title: 'Medical records', blurb: 'Upload medical results. Abiworkers records the outcome.', fields: [
    f('home_medical_file', 'Home country medical', 'file'),
    f('uae_medical_file', 'UAE medical', 'file', { showIf: insideUAE }),
  ] },
  { id: 'passportInfo', title: 'Passport details', blurb: 'Check the details we read from your passport.', fields: [
    f('passport_number', 'Passport number', 'text', req),
    f('passport_place_of_issue', 'Place of issue'),
    f('passport_date_issued', 'Date issued', 'date'),
    f('passport_expiry_date', 'Expiry date', 'date', req),
  ] },
  { id: 'emiratesId', title: 'Emirates ID details', blurb: 'Only if you already hold an Emirates ID.', showIf: insideUAE, revealLabel: 'I have an Emirates ID to add', fields: [
    f('emirates_id_number', 'Emirates ID number'),
  ] },
  { id: 'labour', title: 'Labour information', blurb: 'Only if you already hold a UAE labour card.', showIf: insideUAE, revealLabel: 'I have a UAE labour card to add', fields: [
    f('labour_id', 'Labour ID'), f('labour_issue_date', 'Labour issue date', 'date'), f('labour_expiry_date', 'Labour expiry date', 'date'),
    f('labour_documents_file', 'Labour documents', 'file'),
  ] },
  { id: 'insurance', title: 'Health insurance', blurb: 'Only if you already have health insurance.', showIf: insideUAE, revealLabel: 'I have health insurance to add', fields: [
    f('insurance_id', 'Insurance ID'), f('insurance_effectivity_date', 'Effectivity date', 'date'), f('insurance_expiry_date', 'Expiry date', 'date'),
  ] },
  { id: 'bank', title: 'Bank details', blurb: 'Where your salary will be paid.', fields: [
    f('bank_name', 'Bank name'), f('bank_branch', 'Branch'), f('bank_account_number', 'Account number'), f('iban_number', 'IBAN number'),
  ] },
  { id: 'emergency', title: 'Emergency contact', blurb: 'Someone we can call if anything happens.', fields: [
    f('emergency_name', 'Full name', 'text', req), f('emergency_relationship', 'Relationship'),
    f('emergency_telephone', 'Telephone number'), f('emergency_mobile', 'Mobile number', 'text', req),
    f('emergency_address', 'Address'), f('emergency_country', 'Country', 'country'),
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
];

export const filled = (v) => {
  if (Array.isArray(v)) return v.length > 0;
  if (v && typeof v === 'object') return Object.keys(v).length > 0;
  return v !== undefined && v !== null && v !== '';
};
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

// Ready = profile 100% complete and signed, and documents verified by staff.
export function computeCompletion(p, office) {
  const sections = SECTIONS.filter((s) => sectionVisible(s, p));
  const required = sections.flatMap((s) => s.fields).filter((x) => x.required && fieldVisible(x, p));
  const missing = required.filter((x) => !filled(p[x.key]));
  const missingDocuments = missing.filter(isDoc).map((x) => x.label);
  const missingRequirements = missing.filter((x) => !isDoc(x)).map((x) => x.label);
  if (!p.consent_accepted) missingRequirements.push('Declaration & digital consent');
  const total = required.length + 1;
  const done = total - missingDocuments.length - missingRequirements.length;
  const percent = Math.round((done / total) * 100);
  const isComplete = percent === 100;
  return { percent, missingDocuments, missingRequirements, isComplete, isReady: isComplete && !!office?.documents_verified };
}

export function sectionDone(section, p) {
  if (section.id === 'declaration') return !!p.consent_accepted;
  const required = section.fields.filter((x) => x.required && fieldVisible(x, p));
  if (required.length) return required.every((x) => filled(p[x.key]));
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