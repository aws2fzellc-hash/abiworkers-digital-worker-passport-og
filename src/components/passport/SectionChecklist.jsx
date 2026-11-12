import { Link } from 'react-router-dom';
import { Check, ArrowUpRight } from 'lucide-react';
import { SECTIONS, sectionDone, sectionVisible } from '@/lib/passportSchema';
import { useLanguage } from '@/lib/i18n';

export default function SectionChecklist({ passport, editBase = '/passport/edit?' }) {
  const { t } = useLanguage();
  return (
    <section>
      <h2 className="font-heading text-2xl font-light">{t('Passport sections')}</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.filter((s) => sectionVisible(s, passport) && (!s.staffOnly || editBase.includes('id='))).map((s, i) => {
          const done = sectionDone(s, passport);
          return (
            <Link key={s.id} to={`${editBase}section=${s.id}`}
              className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs ${done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                {done ? <Check className="h-4 w-4" /> : String(i + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0 flex-1 text-sm font-medium">{t(s.title)}</span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}