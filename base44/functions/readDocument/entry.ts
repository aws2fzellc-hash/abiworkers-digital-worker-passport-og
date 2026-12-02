import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Reads a document attached to a passport the caller may access.
const FILE_FIELDS = [
  'passport_file', 'emirates_id_file', 'labour_card_file', 'labour_documents_file',
  'insurance_card_file', 'cv_file', 'home_medical_file', 'inbound_medical_file',
  'uae_medical_file', 'visa_file', 'profile_picture', 'full_body_picture', 'intro_video_file',
];

function allowedFiles(passport) {
  if (!passport) return [];
  const documents = Array.isArray(passport.documents) ? passport.documents : [];
  return [...FILE_FIELDS.map((key) => passport[key]), ...documents.map((doc) => doc?.file)]
    .filter((uri) => typeof uri === 'string' && uri.length > 0);
}

const SPECS = {
  passport: {
    label: 'passport photo page',
    fields: {
      full_name: 'full name of the passport holder as printed',
      nationality: 'nationality, written as the English country name, for example Philippines',
      date_of_birth: 'date of birth',
      passport_number: 'passport number',
      passport_place_of_issue: 'place of issue',
      passport_date_issued: 'date of issue',
      passport_expiry_date: 'date of expiry',
    },
    dates: ['date_of_birth', 'passport_date_issued', 'passport_expiry_date'],
  },
  emirates_id: {
    label: 'Emirates ID card',
    fields: {
      full_name: 'full name in English as printed',
      nationality: 'nationality, written as the English country name, for example Philippines',
      date_of_birth: 'date of birth',
      emirates_id_number: 'the 15 digit ID number',
    },
    dates: ['date_of_birth'],
  },
  labour_card: {
    label: 'UAE labour card',
    fields: {
      full_name: 'worker name as printed',
      labour_id: 'labour card or labour contract number',
      labour_issue_date: 'issue date',
      labour_expiry_date: 'expiry date',
    },
    dates: ['labour_issue_date', 'labour_expiry_date'],
  },
  insurance_card: {
    label: 'health insurance card',
    fields: {
      full_name: 'member name as printed',
      insurance_id: 'insurance or member ID number',
      insurance_effectivity_date: 'effectivity or start date',
      insurance_expiry_date: 'expiry date',
    },
    dates: ['insurance_effectivity_date', 'insurance_expiry_date'],
  },
  visa: {
    label: 'UAE residence or entry visa',
    fields: {
      full_name: 'holder name in English as printed',
      nationality: 'nationality, written as the English country name, for example Philippines',
      passport_number: 'passport number',
      visa_reference_number: 'visa file number, UID or reference number',
    },
    dates: [],
  },
  cv: {
    label: 'CV or resume',
    fields: {
      full_name: 'full name',
      email: 'email address',
      mobile_number: 'mobile phone number',
      home_address: 'home address',
      certifications: 'certificates and trainings listed, comma separated',
      other_skills: 'skills listed, comma separated',
    },
    dates: [],
    lists: {
      work_experience: {
        position: 'job title',
        country: 'country of the job, in English',
        employer: 'employer or company name',
        main_duties: 'short summary of the duties',
        months: 'total length of the job in months, as a number',
      },
      education: {
        school: 'school name',
        course: 'course or degree',
        year_completed: 'year completed',
      },
    },
  },
};

const pad = (n) => String(n).padStart(2, '0');

function toISO(value) {
  const s = String(value || '').trim();
  let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(s);
  if (m) return `${m[1]}-${pad(m[2])}-${pad(m[3])}`;
  m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s);
  if (m) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    const day = a > 12 ? a : b > 12 ? b : a;
    const month = a > 12 ? b : b > 12 ? a : b;
    return `${m[3]}-${pad(month)}-${pad(day)}`;
  }
  const d = new Date(s);
  if (!Number.isNaN(d.getTime()) && d.getFullYear() > 1900) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  return '';
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { file_uri, kind } = body;
    if (!file_uri || typeof file_uri !== 'string' || file_uri.length > 500) return Response.json({ error: 'file_uri is required' }, { status: 400 });
    const spec = typeof kind === 'string' && Object.hasOwn(SPECS, kind) ? SPECS[kind] : null;

    const passports = base44.asServiceRole.entities.WorkerPassport;
    const staff = user.role === 'admin';
    const query = staff
      ? { $or: [...FILE_FIELDS.map((key) => ({ [key]: file_uri })), { 'documents.file': file_uri }] }
      : { owner_user_id: user.id };
    const { items: [passport] } = await passports.filter(query, { limit: 1 });
    if ((!staff && passport?.owner_user_id !== user.id) || !allowedFiles(passport).includes(file_uri)) {
      return Response.json({ error: 'forbidden' }, { status: 403 });
    }
    if (!spec) return Response.json({ error: 'Unknown document kind' }, { status: 400 });

    const { signed_url } = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({ file_uri, expires_in: 300 });

    const properties = {
      raw_text: { type: 'string', description: 'Verbatim readable text, including printed MRZ lines and their line breaks if present. Do not reconstruct unreadable characters.' },
      confidence: { type: 'number', description: 'An available OCR confidence score from 0 to 1. Omit if unavailable; do not invent one.' },
    };
    for (const [key, description] of Object.entries(spec.fields)) properties[key] = { type: 'string', description };
    for (const [key, shape] of Object.entries(spec.lists || {})) {
      const item = {};
      for (const [k, description] of Object.entries(shape)) item[k] = { type: 'string', description };
      properties[key] = { type: 'array', items: { type: 'object', properties: item } };
    }

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: [
        `Read this photo or scan of a ${spec.label} belonging to a job applicant.`,
        'Return only what is actually printed and readable on the document.',
        'Never guess and never invent a value. Leave out anything you cannot read clearly.',
        'Return dates in the structured fields as YYYY-MM-DD. Preserve dates and line breaks as printed in raw_text.',
      ].join(' '),
      file_urls: [signed_url],
      response_json_schema: { type: 'object', properties },
    });

    const raw = result && typeof result === 'object' ? result : {};
    const fields = {};
    for (const key of Object.keys(spec.fields)) {
      const value = raw[key];
      if (typeof value !== 'string') continue;
      const text = value.trim().slice(0, 300);
      if (!text) continue;
      if (spec.dates.includes(key)) {
        const iso = toISO(text);
        if (iso) fields[key] = iso;
      } else {
        fields[key] = text;
      }
    }
    for (const [key, shape] of Object.entries(spec.lists || {})) {
      const rows = (Array.isArray(raw[key]) ? raw[key] : []).slice(0, 15).map((row) => {
        const out = {};
        for (const k of Object.keys(shape)) {
          const text = String((row && row[k]) ?? '').trim().slice(0, 300);
          if (!text) continue;
          if (k === 'months') {
            const n = Math.round(Number(text.replace(/[^\d.]/g, '')));
            if (n > 0) out[k] = n;
          } else {
            out[k] = text;
          }
        }
        return out;
      }).filter((r) => Object.keys(r).length);
      if (rows.length) fields[key] = rows;
    }
    const raw_text = typeof raw.raw_text === 'string' ? raw.raw_text.slice(0, 24000) : '';
    const confidence = Number.isFinite(raw.confidence) && raw.confidence >= 0 && raw.confidence <= 1 ? raw.confidence : null;
    return Response.json({ fields, raw_text, confidence });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}