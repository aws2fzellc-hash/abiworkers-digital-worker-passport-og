import { useState } from 'react';
import { format } from 'date-fns';
import { PenLine } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { CONSENTS, hasIntroductionVideo } from '@/lib/passportSchema';
import { useLanguage } from '@/lib/i18n';

export default function Declaration({ data, readOnly, saving, onSubmit }) {
  const { t } = useLanguage();
  const signed = !!data.consent_accepted;
  const [checked, setChecked] = useState(() => CONSENTS.map(() => signed));
  const all = checked.every(Boolean);
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        {CONSENTS.map((text, i) => (
          <label key={i} className="flex cursor-pointer gap-4 rounded-2xl border border-border bg-card p-4">
            <Checkbox className="mt-0.5" checked={checked[i]} disabled={signed || readOnly} onCheckedChange={(v) => setChecked((c) => c.map((x, j) => (j === i ? !!v : x)))} />
            <span className="text-sm leading-relaxed">{i + 1}. {t(text)}</span>
          </label>
        ))}
      </div>
      {signed ? (
        <div className="rounded-2xl bg-primary/5 p-5 text-sm">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{t('Electronically signed')}</p>
          <p className="mt-2 font-heading text-2xl">{data.consent_name}</p>
          <p className="mt-1 text-muted-foreground">{format(new Date(data.consent_timestamp), "dd/MM/yyyy 'at' HH:mm")}</p>
        </div>
      ) : readOnly ? (
        <p className="text-sm text-muted-foreground">The applicant has not signed the declaration yet. Only the applicant can sign.</p>
      ) : (
        <div>
          {!data.full_name && <p className="mb-3 text-sm text-destructive">{t('Add your full name in Personal information before signing.')}</p>}
          {!hasIntroductionVideo(data) && <p className="mb-3 text-sm text-destructive">{t('Introduction video')} *</p>}
          <Button disabled={!all || saving || !data.full_name || !hasIntroductionVideo(data)} onClick={onSubmit} className="h-12 w-full rounded-full sm:w-auto sm:px-8">
            <PenLine className="mr-2 h-4 w-4" /> {t('Sign and submit as {x}', { x: data.full_name || '…' })}
          </Button>
        </div>
      )}
    </div>
  );
}