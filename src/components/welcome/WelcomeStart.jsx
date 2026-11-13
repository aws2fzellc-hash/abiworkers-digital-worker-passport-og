import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

// Opens the passport application where the applicant left off.
export default function WelcomeStart({ percent }) {
  const { t } = useLanguage();
  return (
    <Link to="/passport/edit"
      className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
      {t(percent > 0 ? 'Continue my profile' : 'Start my profile')} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
    </Link>
  );
}