import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { generateIds } from '@/lib/passportSchema';

const P = base44.entities.WorkerPassport;
const O = base44.entities.WorkerOffice;

// Loads the applicant's own passport, creating it on first visit.
export function useMyPassport(user) {
  return useQuery({
    queryKey: ['myPassport', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const found = await P.filter({ created_by_id: user.id });
      if (found.length) return found[0];
      return P.create({
        ...generateIds(), full_name: user.full_name || '', name_search: (user.full_name || '').toLowerCase(),
        email: user.email, completion_percent: 0, is_ready: false,
      });
    },
  });
}

export function usePassport(id) {
  return useQuery({ queryKey: ['passport', id], enabled: !!id, queryFn: () => P.get(id) });
}

export function useOffice(workerId) {
  return useQuery({
    queryKey: ['office', workerId],
    enabled: !!workerId,
    queryFn: async () => (await O.filter({ worker_id: workerId }))[0] ?? null,
  });
}