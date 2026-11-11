import { Outlet, NavLink, Link } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import useMe from '@/hooks/useMe';
import { isStaff, isFullAdmin } from '@/lib/roles';

const linkClass = ({ isActive }) =>
  `whitespace-nowrap rounded-full px-4 py-2 text-sm transition-colors ${isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`;

export default function AppShell() {
  const { data: me } = useMe();
  const links = isStaff(me)
    ? [['/console', 'Workers'], ['/console/ready', 'Ready Applicants'], ['/console/jobs', 'Job Orders'], ...(isFullAdmin(me) ? [['/console/reports', 'Reports'], ['/console/agencies', 'Partner Agencies'], ['/console/team', 'Team']] : [])]
    : [['/', 'My Passport'], ['/passport/edit', 'Edit Profile']];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <Link to="/" className="flex items-baseline gap-2">
            <span className="font-heading text-xl tracking-tight">Abiworkers</span>
            <span className="hidden text-[10px] uppercase tracking-[0.3em] text-accent sm:inline">Digital Passport</span>
          </Link>
          <button onClick={() => base44.auth.logout()} className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end className={linkClass}>{label}</NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8 sm:py-12 print:p-0">
        <Outlet />
      </main>
    </div>
  );
}