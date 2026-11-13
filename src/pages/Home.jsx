import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import Welcome from '@/components/welcome/Welcome';
import { welcomeSeen } from '@/lib/welcome';
import ApplicantHome from '@/components/passport/ApplicantHome';
import Loader from '@/components/Loader';
import useMe from '@/hooks/useMe';
import { useMyPassport, useOffice } from '@/hooks/usePassport';
import { isStaff } from '@/lib/roles';

export default function Home() {
  const { data: me } = useMe();
  const [welcome, setWelcome] = useState(() => !welcomeSeen());
  const staff = isStaff(me);
  const { data: passport } = useMyPassport(me && !staff ? me : null);
  const { data: office } = useOffice(passport?.id);
  if (!me) return <Loader />;
  if (staff) return <Navigate to="/console" replace />;
  if (!passport) return <Loader />;
  if (welcome) return <Welcome passport={passport} office={office} onSkip={() => setWelcome(false)} />;
  return <ApplicantHome passport={passport} office={office} />;
}