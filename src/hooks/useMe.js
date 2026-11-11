import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function useMe() {
  return useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me(), staleTime: 5 * 60 * 1000 });
}