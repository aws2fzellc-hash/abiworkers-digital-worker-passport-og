import { Outlet } from 'react-router-dom';
import { LanguageProvider } from '@/lib/i18n';
import LanguagePicker from '@/components/LanguagePicker';

// Sign-in and sign-up screens in the applicant's language, with the picker in the corner.
export default function AuthLanguage() {
  return (
    <LanguageProvider enabled>
      <div className="absolute end-4 top-4 z-10 rounded-full bg-primary text-primary-foreground">
        <LanguagePicker />
      </div>
      <Outlet />
    </LanguageProvider>
  );
}