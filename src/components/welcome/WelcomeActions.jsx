import { ArrowRight, ClipboardList } from 'lucide-react';
import WelcomeStart from '@/components/welcome/WelcomeStart';
import { useLanguage } from '@/lib/i18n';

// The applicant's choice of next step, with their progress so far.
export default function WelcomeActions({ percent, onNeeds, onSkip }) {
  const { t } = useLanguage();
  return (
    <div className="mt-8 rounded-3xl bg-secondary p-6 text-secondary-foreground sm:p-8">
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-secondary-foreground/70">
        <span>{t('Profile completion')}</span>
        <span className="font-heading text-2xl normal-case tracking-normal text-primary">{percent}%</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary-foreground/15">
        <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${percent}%` }} />
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <WelcomeStart percent={percent} />
        <button type="button" onClick={onNeeds}
          className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-secondary-foreground/30 px-6 py-3 text-sm font-medium transition-colors hover:bg-secondary-foreground/10">
          <ClipboardList className="h-4 w-4" /> {t('See what I will need')}
        </button>
      </div>
      <button type="button" onClick={onSkip}
        className="mx-auto mt-5 flex items-center gap-2 text-sm text-secondary-foreground/70 transition-colors hover:text-secondary-foreground">
        {t('Go to my passport')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
      </button>
    </div>
  );
}