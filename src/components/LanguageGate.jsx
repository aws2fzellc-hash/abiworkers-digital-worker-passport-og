import { Check, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LANGUAGES, useLanguage } from '@/lib/i18n';

// Shown to an applicant once, before the application starts.
export default function LanguageGate() {
  const { lang, setLang, confirm, t } = useLanguage();
  return (
    <div className="mx-auto max-w-md">
      <Globe className="h-8 w-8 text-primary" />
      <h1 className="mt-4 font-heading text-3xl font-light">{t('Choose your language')}</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t('You can change the language at any time from the top of the screen.')}</p>
      <div className="mt-6 grid grid-cols-2 gap-2">
        {LANGUAGES.map(([code, name]) => (
          <button key={code} aria-pressed={code === lang} onClick={() => setLang(code)}
            className={`flex min-h-12 items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-start text-sm transition-colors ${code === lang ? 'border-primary bg-primary/10 font-medium' : 'border-border bg-card hover:border-primary/60'}`}>
            {name}
            {code === lang && <Check className="h-4 w-4 shrink-0 text-primary" />}
          </button>
        ))}
      </div>
      <Button className="mt-6 h-12 w-full rounded-full" onClick={confirm}>{t('Continue')}</Button>
    </div>
  );
}