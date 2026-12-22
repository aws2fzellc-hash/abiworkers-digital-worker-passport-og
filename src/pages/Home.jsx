import { Navigate } from 'react-router-dom';
import Loader from '@/components/Loader';
import ApplicantHome from '@/components/passport/ApplicantHome';
import useMe from '@/hooks/useMe';
import { useMyPassport, useOffice } from '@/hooks/usePassport';
import { isStaff, isDemandAgency } from '@/lib/roles';

export default function Home() {
  const { data: me, isLoading: loadingMe } = useMe();
  const passport = useMyPassport();
  const office = useOffice(passport.data?.id);

  if (loadingMe || !me) return <Loader />;
  if (isStaff(me)) return <Navigate to="/console" replace />;
  if (isDemandAgency(me)) return <Navigate to="/agency" replace />;
  if (passport.isLoading || (passport.data && office.isLoading)) return <Loader />;
  if (!passport.data) return <Navigate to="/passport/edit" replace />;

  return <ApplicantHome passport={passport.data} office={office.data} />;
}
