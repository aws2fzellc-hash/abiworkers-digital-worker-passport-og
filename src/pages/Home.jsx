import { Navigate } from 'react-router-dom';
import ApplicantHome from '@/components/passport/ApplicantHome';
import Loader from '@/components/Loader';
import useMe from '@/hooks/useMe';
import { useMyPassport, useOffice } from '@/hooks/usePassport';
import { isStaff } from '@/lib/roles';

export default function Home() {
  const { data: me } = useMe();
  const staff = isStaff(me);
  const { data: passport } = useMyPassport(me && !staff ? me : null);
  const { data: office } = useOffice(passport?.id);
  if (!me) return <Loader />;
  if (staff) return <Navigate to="/console" replace />;
  if (!passport) return <Loader />;
  return <ApplicantHome passport={passport} office={office} />;
}