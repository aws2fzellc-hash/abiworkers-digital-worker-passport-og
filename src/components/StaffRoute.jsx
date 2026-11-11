import { Navigate, Outlet } from 'react-router-dom';
import useMe from '@/hooks/useMe';
import Loader from '@/components/Loader';
import { isStaff, isFullAdmin } from '@/lib/roles';

export default function StaffRoute({ adminOnly = false }) {
  const { data: me, isLoading } = useMe();
  if (isLoading) return <Loader />;
  if (!isStaff(me) || (adminOnly && !isFullAdmin(me))) return <Navigate to="/" replace />;
  return <Outlet />;
}