import { fieldLabelFor } from '@/lib/passportSchema';
import { useLanguage } from '@/lib/i18n';

export default function PassportValidation({ fields, errors }) {
  const { t } = useLanguage();
  const invalid = fields.filter(({ key }) => errors[key]);
  if (!invalid.length) return null;
  return (
    <ul role="alert" className="mb-4 space-y-1 text-sm text-destructive">
      {invalid.map(({ key }) => <li key={key}><strong>{t(fieldLabelFor(key))}:</strong> {t(errors[key])}</li>)}
    </ul>
  );
}