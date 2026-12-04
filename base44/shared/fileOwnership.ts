// Private uploads are stored under mp/private/<app id>/app-users/<uploader id>/, a path the
// platform sets at upload time. Callers cannot choose it, so it shows who uploaded a file.
export const FILE_FIELDS = [
  'passport_file', 'emirates_id_file', 'labour_card_file', 'labour_documents_file',
  'insurance_card_file', 'cv_file', 'home_medical_file', 'inbound_medical_file',
  'uae_medical_file', 'visa_file', 'profile_picture', 'full_body_picture', 'intro_video_file',
];

const isUri = (uri) => typeof uri === 'string' && uri.length > 0;

export function passportFiles(passport) {
  if (!passport) return [];
  const documents = Array.isArray(passport.documents) ? passport.documents : [];
  return [...FILE_FIELDS.map((key) => passport[key]), ...documents.map((doc) => doc?.file)].filter(isUri);
}

export function uploadedByOneOf(uri, userIds) {
  const appId = Deno.env.get('BASE44_APP_ID');
  if (!appId || typeof uri !== 'string') return false;
  const prefix = `mp/private/${appId}/app-users/`;
  if (!uri.startsWith(prefix)) return false;
  const [uploader, name, ...extra] = uri.slice(prefix.length).split('/');
  return extra.length === 0 && Boolean(name) && userIds.filter(Boolean).includes(uploader);
}

// File references in a patch. Unknown shapes are returned as-is so the caller rejects them.
export function patchFiles(patch) {
  const found = {};
  for (const key of FILE_FIELDS) {
    if (key in patch && patch[key] !== null && patch[key] !== '') found[key] = [patch[key]];
  }
  if ('documents' in patch && patch.documents !== null) {
    found.documents = Array.isArray(patch.documents)
      ? patch.documents.map((doc) => (doc && typeof doc === 'object' ? doc.file : doc)).filter((v) => v !== undefined && v !== null && v !== '')
      : [patch.documents];
  }
  return found;
}