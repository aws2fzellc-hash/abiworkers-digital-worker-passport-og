import { Globe } from 'lucide-react';
import { LANGUAGES, useLanguage } from '@/lib/i18n';

export default function LanguagePicker() {
  const { lang, setLang, t } = useLanguage();
  return (
    <label className="flex items-center gap-1.5 rounded-full bg-primary-foreground/10 px-3 py-1.5 text-sm">
      <Globe className="h-4 w-4 shrink-0" />
      <select aria-label={t('Language')} value={lang} onChange={(e) => setLang(e.target.value)} className="max-w-[7.5rem] bg-transparent outline-none">
        {LANGUAGES.map(([code, name]) => <option key={code} value={code} className="bg-background text-foreground">{name}</option>)}
      </select>
    </label>
  );
}