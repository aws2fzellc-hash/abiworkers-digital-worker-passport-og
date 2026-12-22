import { Outlet, NavLink, Link } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import useMe from '@/hooks/useMe';
import { Image } from '@/components/ui/image';
import { isStaff, isFullAdmin, isDemandAgency } from '@/lib/roles';
import { LanguageProvider, useLanguage } from '@/lib/i18n';
import LanguagePicker from '@/components/LanguagePicker';
import LanguageGate from '@/components/LanguageGate';

const linkClass = ({ isActive }) =>
  `whitespace-nowrap rounded-full px-4 py-2 text-sm transition-colors ${isActive ? 'bg-secondary text-secondary-foreground' : 'text-primary-foreground/75 hover:text-primary-foreground'}`;

function Shell({ me }) {
  const { t, picked } = useLanguage();
  let links;
  if (isDemandAgency(me) && !isStaff(me)) {
    links = [['/agency', 'My Job Orders'], ['/agency/jobs/new', 'New Job Order']];
  } else if (me?.agency_portal_role === 'supply' && !isStaff(me)) {
    links = [['/agency/supply', 'My Referred Workers']];
  } else if (isStaff(me)) {
    links = [
      ['/console', 'Workers'],
      ['/console/ready', 'Ready Applicants'],
      ['/console/jobs', 'Job Orders'],
      ...(isFullAdmin(me)
        ? [
            ['/console/cancelled', 'Cancelled Applicants'],
            ['/console/reports', 'Reports'],
            ['/console/agencies', 'Partner Agencies'],
            ['/console/announcements', 'Announcements'],
            ['/console/team', 'Team'],
          ]
        : []),
    ];
  } else {
    links = [['/', t('My Passport')], ['/passport/edit', t('Edit Profile')]];
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-30 bg-primary text-primary-foreground shadow-sm print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <Link to={isDemandAgency(me) && !isStaff(me) ? '/agency' : me?.agency_portal_role === 'supply' ? '/agency/supply' : '/'} className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-background">
              <Image src="https://base44.app/api/apps/6af4e2a610f651ed73c47e17/files/mp/public/6af4e2a610f651ed73c47e17/b148e60ca_abiworkers-logo.png" alt="Abiworkers" fittingType="fill" className="h-10 w-10" />
            </span>
            <span>
              <span className="block font-heading text-xl leading-none tracking-tight">Abiworkers</span>
              <span className="mt-1 block text-[9px] uppercase tracking-[0.3em] text-primary-foreground/75">
                {isDemandAgency(me) && !isStaff(me) ? 'Partner portal' : me?.agency_portal_role === 'supply' ? 'Supply portal' : t('Digital Worker Passport')}
              </span>
            </span>
          </Link>
          <div className="flex shrink-0 items-center gap-3">
            {me && !isStaff(me) && !isDemandAgency(me) && me?.agency_portal_role !== 'supply' && <LanguagePicker />}
            <button onClick={() => base44.auth.logout()} className="flex items-center gap-2 text-sm text-primary-foreground/75 transition-colors hover:text-primary-foreground">
              <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">{t('Sign out')}</span>
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/agency' || to === '/' || to === '/agency/supply'} className={linkClass}>{label}</NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl flex-1 px-5 py-8 sm:py-12 print:p-0">
        {me && !isStaff(me) && !isDemandAgency(me) && me?.agency_portal_role !== 'supply' && !picked ? <LanguageGate /> : <Outlet />}
      </main>
      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground print:hidden">
        <p>Abiworkers is a brand of Abigail Worker Services 2 Fze Llc</p>
        <p className="mt-1">Email: <a href="mailto:info@abiworkers.ae" className="underline">info@abiworkers.ae</a> · Tel: <a href="tel:+971553300539" className="underline">+971 55 330 0539</a></p>
      </footer>
    </div>
  );
}

export default function AppShell() {
  const { data: me } = useMe();
  return <LanguageProvider enabled={!!me && !isStaff(me) && !isDemandAgency(me) && me?.agency_portal_role !== 'supply'}><Shell me={me} /></LanguageProvider>;
}
