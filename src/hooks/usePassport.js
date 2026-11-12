import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { saveWorker } from '@/lib/workerApi';
import { appliedFrom } from '@/lib/attribution';

const P = base44.entities.WorkerPassport;
const O = base44.entities.WorkerOffice;

// Loads the applicant's own passport; the server creates it on first visit.
export function useMyPassport(user) {
  return useQuery({
    queryKey: ['myPassport', user?.id],
    enabled: !!user,
    queryFn: async () => (await saveWorker({ action: 'ensure', ...appliedFrom() })).passport,
  });
}

export function usePassport(id) {
  return useQuery({ queryKey: ['passport', id], enabled: !!id, queryFn: () => P.get(id) });
}

// The employee number lives in a staff-only record, so it is only asked for on staff screens.
export function useEmployeeNumber(workerId, staff) {
  return useQuery({
    queryKey: ['office', workerId, 'employment'],
    enabled: !!workerId && !!staff,
    queryFn: async () => (await base44.entities.WorkerEmployment.filter({ worker_id: workerId }))[0]?.employee_number ?? null,
  });
}

export function useOffice(workerId) {
  return useQuery({
    queryKey: ['office', workerId],
    enabled: !!workerId,
    queryFn: async () => (await O.filter({ worker_id: workerId }))[0] ?? null,
  });
}