import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/i18n';

// Shown right after the passport is read, so the applicant sees what was found.
export default function PassportReadCard({ data, onReview }) {
  const { t, country } = useLanguage();
  const rows = [['Name', data.full_name], ['Nationality', country(data.nationality)], ['Passport', data.passport_number]];
  return (
    <div className="mb-5 rounded-2xl border border-primary bg-primary/10 p-5">
      <p className="flex items-center gap-2 font-heading text-lg"><CheckCircle2 className="h-5 w-5 shrink-0 text-primary" /> {t('Passport read successfully')}</p>
      <dl className="mt-4 space-y-3">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{t(label)}</dt>
            <dd className="mt-0.5 break-words text-base font-medium">{value || t('Not found, please type it in')}</dd>
          </div>
        ))}
      </dl>
      <Button className="mt-5 h-12 w-full rounded-full" onClick={onReview}>{t('Review information')} <ArrowRight className="h-4 w-4 rtl:rotate-180" /></Button>
    </div>
  );
}