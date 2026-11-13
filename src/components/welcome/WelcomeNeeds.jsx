import { motion } from 'framer-motion';
import { ArrowLeft, Check } from 'lucide-react';
import WelcomeStart from '@/components/welcome/WelcomeStart';
import { useLanguage } from '@/lib/i18n';

const ITEMS = [
  'Your passport, open at the photo page',
  'A clear photo of your face',
  'A full body photo',
  'Your work history: jobs, countries and how long',
  'Your mobile number and an emergency contact',
];

// What to have at hand before starting the application.
export default function WelcomeNeeds({ percent, onBack }) {
  const { t } = useLanguage();
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }} className="mx-auto max-w-xl">
      <button type="button" onClick={onBack} className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {t('Back')}
      </button>
      <h1 className="mt-6 font-heading text-4xl font-light leading-tight">{t('What you will need')}</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t('Have these ready before you start.')}</p>
      <ul className="mt-6 divide-y divide-border rounded-3xl border border-border bg-card px-6">
        {ITEMS.map((item) => (
          <li key={item} className="flex items-center gap-4 py-4 text-sm">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary"><Check className="h-3.5 w-3.5" /></span>
            {t(item)}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{t('Optional: CV, UAE visa, Emirates ID and a short introduction video')}</p>
      <div className="mt-8"><WelcomeStart percent={percent} /></div>
    </motion.div>
  );
}