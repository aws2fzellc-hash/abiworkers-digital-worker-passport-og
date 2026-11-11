import { differenceInYears, format } from 'date-fns';

export const SKILLS = ['Cooking', 'Babysitting', 'Tutoring', 'Driving', 'Swimming', 'Crafting', 'Ironing', 'Washing', 'Cleaning', 'Elderly Care', 'Caregiving', 'Pet Care', 'Gardening', 'Hospitality'];
export const SKILL_LEVELS = ['No Experience', 'Basic', 'Intermediate', 'Expert'];
export const STATUSES = ['Available', 'Selected', 'Chosen', 'Hired', 'Deployed', 'Resigned', 'Back Out', 'Cancelled'];
export const PREFERRED_POSITIONS = ['Housemaid', 'Nanny', 'Cook', 'Driver', 'Caregiver', 'Elderly Care', 'Cleaner', 'Gardener', 'Tutor'];
export const LIVING_ARRANGEMENTS = ['Live-in', 'Live-out', 'Either'];
const LEVELS = ['Basic', 'Intermediate', 'Fluent'];
const MED = ['Pending', 'Passed', 'Failed'];
const YN = ['Yes', 'No'];
const insideUAE = (d) => d.location_type === 'Inside UAE';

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
  { id: 'referral', title: 'Referral Information', blurb: 'How you reached Abiworkers and where you are now.', fields: [
    sel('applicant_source', 'Applicant Source', ['Direct Applicant', 'Partner Agency', 'Agent Referral', 'Employee Referral', 'Website', 'Facebook', 'TikTok', 'Walk-In'], req),
    f('referrer_name', 'Referrer Name'), f('agency_name', 'Agency Name'), f('agent_id', 'Agent ID'), f('agency_location', 'Agency Location'),
    sel('location_type', 'Location Type', ['Inside UAE', 'Outside UAE'], req),
    sel('visa_status', 'Visa Status', ['Transferable Visa', 'Cancelled Visa', 'Own Visa With NOC', 'Visit Visa', 'Tourist Visa'], { showIf: insideUAE }),
    f('visa_reference_number', 'Visa Reference Number', 'text', { showIf: insideUAE }),
  ] },
  { id: 'personal', title: 'Personal Information', blurb: 'Your identity, family, address and physical profile.', fields: [
    f('full_name', 'Full Name', 'text', req), f('nationality', 'Nationality', 'text', req), f('religion', 'Religion'),
    f('date_of_birth', 'Date of Birth', 'date', req),
    f('age', 'Age', 'computed', { compute: (d) => ageFrom(d.date_of_birth) }),
    f('place_of_birth', 'Place of Birth'),
    sel('marital_status', 'Marital Status', ['Single', 'Married', 'Separated', 'Divorced', 'Widowed'], req),
    f('number_of_children', 'Number of Children', 'number'),
    f('children_ages', 'Age of Each Child', 'childAges', { showIf: (d) => Number(d.number_of_children) > 0 }),
    f('home_address', 'Home Address', 'text', req), f('province', 'Province'), f('city', 'City'),
    f('current_uae_address', 'Current UAE Address', 'text', { showIf: insideUAE }),
    f('height_cm', 'Height (cm)', 'number'), f('weight_kg', 'Weight (kg)', 'number'),
    f('complexion', 'Complexion'), f('body_build', 'Body Build'),
    sel('english_level', 'English', LEVELS, req), sel('arabic_level', 'Arabic', ['None', ...LEVELS]),
  ] },
  { id: 'education', title: 'Education', blurb: 'Your highest level of schooling and certificates.', fields: [
    sel('education_level', 'Education Level', ['Vocational', 'High School Undergraduate', 'High School Graduate', 'College Undergraduate', 'College Level', 'College Graduate'], req),
    f('school', 'School'), f('course', 'Course'), f('certifications', 'Certifications', 'textarea'),
  ] },
  { id: 'experience', title: 'Work Experience', blurb: 'Add every job you have held, newest first.', fields: [
    f('work_experience', 'Experience Records', 'list', { addLabel: 'Add experience', item: [
      f('position', 'Position'), f('country', 'Country'), f('employer', 'Employer'),
      f('months', 'Period in Months', 'number'), f('main_duties', 'Main Duties', 'textarea'),
    ] }),
  ] },
  { id: 'skills', title: 'Work Skills Matrix', blurb: 'Rate yourself honestly from 0 (no experience) to 3 (expert).', fields: [
    f('skills', 'Skills', 'rating'), f('other_skills', 'Other Skills', 'textarea'),
  ] },
  { id: 'contact', title: 'Contact Information', blurb: 'How we and your family can reach you.', fields: [
    f('mobile_number', 'Mobile Number', 'text', req), f('family_contact_number', 'Family Contact Number'), f('email', 'Email'),
    f('facebook_account', 'Facebook Account'), f('tiktok_account', 'TikTok Account'), f('instagram_account', 'Instagram Account'),
  ] },
  { id: 'health', title: 'Health & Compliance', blurb: 'Declare your health history truthfully.', fields: [
    sel('health_status', 'Current Health Status', ['Excellent', 'Good', 'Fair', 'Medical Condition'], req),
    f('known_conditions', 'Known Conditions', 'multi', { options: ['Diabetes', 'Hypertension', 'Asthma', 'Heart Disease', 'Kidney Disease', 'Epilepsy', 'Mental Health Condition', 'Other'] }),
    f('childhood_history', 'Childhood History', 'multi', { options: ['BCG Vaccination', 'History of Pneumonia', 'History of TB', 'Lung Disease', 'Vitamin B6 Treatment', 'Vitamin B12 Treatment'] }),
    f('communicable_diseases', 'Communicable Disease Declaration', 'multi', { options: ['TB', 'Hepatitis B', 'Hepatitis C', 'HIV/AIDS'] }),
    sel('pregnancy_declaration', 'Pregnancy Declaration', ['Not Pregnant', 'Pregnant', 'Not Applicable']),
    sel('drug_use_declaration', 'Drug Use Declaration', ['Never Used', 'Past Use', 'Current Use']),
    sel('smoking_status', 'Smoking Status', ['Non-Smoker', 'Occasional Smoker', 'Regular Smoker']),
    sel('visible_tattoo', 'Visible Tattoo', YN), sel('hidden_tattoo', 'Hidden Tattoo', YN),
    f('tattoo_location', 'Tattoo Location'), f('body_marks', 'Body Marks'),
    f('family_medical_history', 'Family Medical History', 'multi', { options: ['Anxiety', 'Depression', 'Bipolar', 'Schizophrenia', 'Diabetes', 'Hypertension', 'TB', 'Cancer', 'Genetic Conditions'] }),
  ] },
  { id: 'medical', title: 'Medical Records', blurb: 'Upload medical results. Abiworkers records the outcome.', fields: [
    f('home_medical_file', 'Home Country Medical', 'file'), f('inbound_medical_file', 'Inbound Medical', 'file'), f('uae_medical_file', 'UAE Medical', 'file'),
  ] },
  { id: 'passportInfo', title: 'Passport Information', blurb: 'Upload the photo page and enter the details as printed.', fields: [
    f('passport_file', 'Passport Copy', 'file', req), f('passport_number', 'Passport Number', 'text', req),
    f('passport_place_of_issue', 'Place of Issue'), f('passport_date_issued', 'Date Issued', 'date'),
    f('passport_expiry_date', 'Expiry Date', 'date', req),
  ] },
  { id: 'labour', title: 'Labour Information', blurb: 'Only if you already hold a UAE labour card.', fields: [
    f('labour_id', 'Labour ID'), f('labour_issue_date', 'Labour Issue Date', 'date'), f('labour_expiry_date', 'Labour Expiry Date', 'date'),
    f('labour_card_file', 'Labour Card', 'file'), f('labour_documents_file', 'Labour Documents', 'file'),
  ] },
  { id: 'emiratesId', title: 'Emirates ID', blurb: 'Only if you already hold an Emirates ID.', fields: [
    f('emirates_id_number', 'Emirates ID Number'), f('emirates_id_file', 'Emirates ID', 'file'),
  ] },
  { id: 'insurance', title: 'Health Insurance', blurb: 'Only if you already have health insurance.', fields: [
    f('insurance_id', 'Insurance ID'), f('insurance_effectivity_date', 'Effectivity Date', 'date'), f('insurance_expiry_date', 'Expiry Date', 'date'),
    f('insurance_card_file', 'Insurance Card', 'file'),
  ] },
  { id: 'bank', title: 'Bank Details', blurb: 'Where your salary will be paid.', fields: [
    f('bank_name', 'Bank Name'), f('bank_branch', 'Branch'), f('bank_account_number', 'Account Number'), f('iban_number', 'IBAN Number'),
  ] },
  { id: 'media', title: 'Media Profile', blurb: 'Clear, recent photos help employers choose you.', fields: [
    f('profile_picture', 'Profile Picture', 'image', req), f('full_body_picture', 'Full Body Picture', 'image', req),
    f('intro_video_link', 'Introduction Video Link'),
  ] },
  { id: 'documents', title: 'Document Repository', blurb: 'Any other certificates, clearances or IDs.', fields: [
    f('documents', 'Documents', 'list', { addLabel: 'Add document', item: [
      f('name', 'Document Name'), f('expiry_date', 'Expiry Date', 'date'), f('file', 'Upload File', 'file'),
    ] }),
  ] },
  { id: 'emergency', title: 'Emergency Contact', blurb: 'Someone we can call if anything happens.', fields: [
    f('emergency_name', 'Full Name', 'text', req), f('emergency_relationship', 'Relationship'),
    f('emergency_telephone', 'Telephone Number'), f('emergency_mobile', 'Mobile Number', 'text', req),
    f('emergency_address', 'Address'), f('emergency_country', 'Country'),
  ] },
  { id: 'preferences', title: 'Work Preferences', blurb: 'Tell us the kind of work you are looking for.', fields: [
    f('preferred_positions', 'Preferred Positions', 'multi', { options: PREFERRED_POSITIONS, required: true }),
    f('preferred_location', 'Preferred Country or Emirate'), f('expected_salary', 'Expected Monthly Salary (AED)', 'number'),
    sel('living_arrangement', 'Living Arrangement', LIVING_ARRANGEMENTS),
    sel('preferred_day_off', 'Preferred Day Off', ['Friday', 'Saturday', 'Sunday', 'Any Day']),
    f('preference_notes', 'Other Preferences', 'textarea'),
  ] },
  { id: 'declaration', title: 'Declaration & Digital Consent', blurb: 'Read carefully. Submitting acts as your electronic signature.', fields: [] },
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
    sel('home_medical_status', 'Home Country Medical', MED), sel('inbound_medical_status', 'Inbound Medical', MED), sel('uae_medical_status', 'UAE Medical', MED),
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
const visible = (field, p) => !field.showIf || field.showIf(p);
const isDoc = (field) => field.type === 'file' || field.type === 'image';

// Ready = profile 100% complete and signed, and documents verified by staff.
export function computeCompletion(p, office) {
  const required = SECTIONS.flatMap((s) => s.fields).filter((x) => x.required && visible(x, p));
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
  const required = section.fields.filter((x) => x.required && visible(x, p));
  if (required.length) return required.every((x) => filled(p[x.key]));
  return section.fields.some((x) => filled(p[x.key]));
}

export const formatDate = (d) => {
  if (!d) return '';
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? d : format(date, 'd MMM yyyy');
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

export function generateIds() {
  const n = String(Date.now()).slice(-7) + Math.floor(10 + Math.random() * 90);
  return {
    application_number: `APP-${new Date().getFullYear()}-${n}`,
    employee_number: `EMP-${n}`,
    worker_uid: `ABW-${n}`,
    hr_code: `HR-${n.slice(-6)}`,
    application_date: format(new Date(), 'yyyy-MM-dd'),
  };
}