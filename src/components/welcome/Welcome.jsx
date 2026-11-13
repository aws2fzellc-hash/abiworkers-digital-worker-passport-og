import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Clock, FolderCheck, ShieldCheck } from 'lucide-react';
import WelcomeActions from '@/components/welcome/WelcomeActions';
import WelcomeNeeds from '@/components/welcome/WelcomeNeeds';
import { computeCompletion } from '@/lib/passportSchema';
import { markWelcomeSeen } from '@/lib/welcome';
import { useLanguage } from '@/lib/i18n';

const BENEFITS = [
  [FolderCheck, 'Fill it in once', 'Your details and documents are saved, so you never start again for each job.'],
  [Briefcase, 'Be considered for more jobs', 'A complete, verified profile can be matched to every opening that suits you.'],
  [ShieldCheck, 'Your documents stay private', 'They are stored securely and shared only with authorized employers and partner agencies.'],
  [Clock, 'Go at your own pace', 'Everything saves as you go. Stop and come back whenever you like.'],
];

// Shown to an applicant after every sign-in, before their passport home.
export default function Welcome({ passport, office, onSkip }) {
  const { t } = useLanguage();
  const [needs, setNeeds] = useState(false);
  useEffect(() => { markWelcomeSeen(); }, []);
  const { percent } = computeCompletion(passport, office);
  if (needs) return <WelcomeNeeds percent={percent} onBack={() => setNeeds(false)} />;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }} className="mx-auto max-w-3xl">
      <p className="text-xs uppercase tracking-[0.3em] text-primary">{t('Welcome to Abiworkers')}</p>
      <h1 className="mt-4 font-heading text-4xl font-light leading-tight sm:text-6xl">{t('One profile. Many opportunities.')}</h1>
      <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
        {t('Abiworkers is a recruitment company in the UAE. We introduce workers like you to employers and partner agencies who are hiring.')}
      </p>

      <WelcomeActions percent={percent} onNeeds={() => setNeeds(true)} onSkip={onSkip} />

      <h2 className="mt-12 font-heading text-2xl font-light">{t('Why complete your profile')}</h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {t('Your Worker Passport is your profile with us. Our recruiters can only recommend profiles that are complete, so finishing yours is what gets you seen by employers.')}
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {BENEFITS.map(([Icon, title, text], i) => (
          <motion.div key={title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 + i * 0.08 }}
            className="rounded-3xl border border-border bg-card p-6">
            <Icon className="h-5 w-5 text-primary" />
            <h3 className="mt-4 font-heading text-xl">{t(title)}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(text)}</p>
          </motion.div>
        ))}
      </div>
      <p className="mt-8 text-sm leading-relaxed text-muted-foreground">{t('A complete profile does not guarantee a job. It makes sure you are considered.')}</p>
    </motion.div>
  );
}