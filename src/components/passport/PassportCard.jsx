import { motion } from 'framer-motion';
import { User } from 'lucide-react';
import PrivateImage from '@/components/passport/PrivateImage';
import { formatDate } from '@/lib/passportSchema';
import { useLanguage } from '@/lib/i18n';
import { useEmployeeNumber } from '@/hooks/usePassport';

// The employee number is shown to staff only.
export default function PassportCard({ passport, status = 'Available', completion, staff = false }) {
  const { t, country } = useLanguage();
  const { data: employeeNumber } = useEmployeeNumber(passport.id, staff);
  const facts = [
    ['Worker ID', passport.worker_uid], ['Application No.', passport.application_number],
    ...(staff ? [['Employee No.', employeeNumber]] : []), ['HR Code', passport.hr_code],
    ['Applied', formatDate(passport.application_date)], ['Status', status],
  ];
  return (
    <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-[2rem] bg-primary p-7 text-primary-foreground sm:p-12">
      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-accent/30" />
      <div className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full border border-accent/20" />
      <p className="text-[10px] uppercase tracking-[0.35em] text-accent">{t('Abiworkers · Digital Worker Passport')}</p>
      <div className="mt-8 flex items-end gap-5">
        <div className="flex h-28 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary-foreground/10">
          {passport.profile_picture
            ? <PrivateImage uri={passport.profile_picture} alt={passport.full_name} className="h-full w-full" />
            : <User className="h-8 w-8 text-primary-foreground/40" />}
        </div>
        <div className="min-w-0">
          <h1 className="font-heading text-3xl font-light leading-tight sm:text-5xl">{passport.full_name || t('Your name')}</h1>
          <p className="mt-2 text-sm text-primary-foreground/60">{country(passport.nationality) || t('Nationality not set')}</p>
        </div>
      </div>
      <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-6">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[10px] uppercase tracking-[0.2em] text-primary-foreground/50">{t(label)}</dt>
            <dd className="mt-1 text-sm font-medium">{value || '—'}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-10">
        <div className="flex items-baseline justify-between text-sm">
          <span className="text-primary-foreground/60">{t('Profile completion')}</span>
          <span className="font-heading text-2xl text-accent">{completion.percent}%</span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-primary-foreground/15">
          <motion.div initial={{ width: 0 }} animate={{ width: `${completion.percent}%` }} transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }} className="h-full rounded-full bg-accent" />
        </div>
      </div>
    </motion.section>
  );
}