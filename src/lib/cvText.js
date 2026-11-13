// Arabic wording for the Abiworkers CV. Only headings and fixed choices are translated;
// names, employers, duties and countries stay exactly as they were entered.
const AR = {
  'Curriculum Vitae': 'السيرة الذاتية', 'Worker ID': 'رقم العامل', 'Personal details': 'البيانات الشخصية',
  Nationality: 'الجنسية', 'Date of birth': 'تاريخ الميلاد', Age: 'العمر', 'Marital status': 'الحالة الاجتماعية',
  Children: 'عدد الأطفال', Religion: 'الديانة', Height: 'الطول', Weight: 'الوزن', Languages: 'اللغات',
  English: 'الإنجليزية', Arabic: 'العربية', Skills: 'المهارات', Profile: 'نبذة', 'Work experience': 'الخبرة العملية',
  Education: 'التعليم', Certifications: 'الشهادات', 'Other skills': 'مهارات أخرى', 'Position not stated': 'الوظيفة غير محددة',
  Generated: 'تاريخ الإصدار', 'Contact Abiworkers to interview this worker': 'تواصل مع Abiworkers لمقابلة هذا العامل',
  None: 'لا يوجد', Basic: 'مبتدئ', Intermediate: 'متوسط', Fluent: 'بطلاقة', Expert: 'خبير',
  Single: 'أعزب / عزباء', Married: 'متزوج / متزوجة', Separated: 'منفصل / منفصلة', Divorced: 'مطلق / مطلقة', Widowed: 'أرمل / أرملة',
  Cooking: 'الطبخ', Babysitting: 'رعاية الأطفال', Tutoring: 'التدريس', Driving: 'القيادة', Swimming: 'السباحة', Crafting: 'الأشغال اليدوية',
  Ironing: 'الكي', Washing: 'الغسيل', Cleaning: 'التنظيف', 'Elderly Care': 'رعاية المسنين', Caregiving: 'الرعاية الشخصية',
  'Pet Care': 'رعاية الحيوانات الأليفة', Gardening: 'البستنة', Hospitality: 'الضيافة',
  Housemaid: 'عاملة منزلية', Nanny: 'مربية أطفال', Cook: 'طباخ / طباخة', Driver: 'سائق', Caregiver: 'مقدم رعاية',
  Cleaner: 'عامل نظافة', Gardener: 'بستاني', Tutor: 'مدرس خصوصي',
  Vocational: 'تعليم مهني', 'High School Undergraduate': 'لم يكمل الثانوية', 'High School Graduate': 'خريج ثانوية',
  'Work preferences': 'تفضيلات العمل', 'Preferred positions': 'الوظائف المفضلة', 'Preferred country': 'الدولة المفضلة',
  'Preferred emirates': 'الإمارات المفضلة', 'Expected salary': 'الراتب المتوقع', month: 'شهرياً', 'Living arrangement': 'نوع الإقامة',
  'Preferred day off': 'يوم الإجازة المفضل', 'Other preferences': 'تفضيلات أخرى',
  'Live-in': 'إقامة داخلية', 'Live-out': 'إقامة خارجية', Either: 'أي منهما',
  Friday: 'الجمعة', Saturday: 'السبت', Sunday: 'الأحد', 'Any Day': 'أي يوم',
  'Abu Dhabi': 'أبوظبي', Dubai: 'دبي', Sharjah: 'الشارقة', Ajman: 'عجمان', 'Ras Al Khaimah': 'رأس الخيمة', Fujairah: 'الفجيرة', 'Umm Al Quwain': 'أم القيوين',
  'College Undergraduate': 'لم يكمل الجامعة', 'College Level': 'مستوى جامعي', 'College Graduate': 'خريج جامعة',
};

export const CV_FORMATS = [['en', 'English'], ['ar', 'العربية'], ['both', 'English + العربية']];
export const arabic = (s) => AR[s] || s;

// Returns the wording for a heading or fixed choice in the chosen CV format.
export const cvLabel = (format) => (s) => {
  if (format === 'ar') return arabic(s);
  return format === 'both' && AR[s] ? `${s} · ${AR[s]}` : s;
};

// Work preference rows for the CV, leaving out anything not filled in.
export const cvPreferences = (p, L) => [
  ['Preferred positions', (p.preferred_positions || []).map(L).join(', ')],
  ['Preferred country', p.preferred_location],
  ['Preferred emirates', p.preferred_location === 'United Arab Emirates' && (p.preferred_emirates || []).map(L).join(', ')],
  ['Expected salary', p.expected_salary && `AED ${Number(p.expected_salary).toLocaleString('en')} / ${L('month')}`],
  ['Living arrangement', p.living_arrangement && L(p.living_arrangement)],
  ['Preferred day off', p.preferred_day_off && L(p.preferred_day_off)],
  ['Other preferences', p.preference_notes],
].filter(([, v]) => v);

export const cvPeriod = (months, ar = false) => {
  const m = Number(months) || 0;
  const y = Math.floor(m / 12);
  const rest = m % 12;
  if (ar) return [y && `${y} سنة`, rest && `${rest} شهر`].filter(Boolean).join(' و');
  return [y && `${y} yr${y > 1 ? 's' : ''}`, rest && `${rest} mo${rest > 1 ? 's' : ''}`].filter(Boolean).join(' ');
};