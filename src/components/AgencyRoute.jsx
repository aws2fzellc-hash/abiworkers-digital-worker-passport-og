import { Navigate, Outlet } from 'react-router-dom';
import useMe from '@/hooks/useMe';
import Loader from '@/components/Loader';
import { isDemandAgency } from '@/lib/roles';

export default function AgencyRoute() {
  const { data: me, isLoading } = useMe();
  if (isLoading) return <Loader />;
  if (!isDemandAgency(me)) return <Navigate to="/" replace />;
  return <Outlet />;
}
