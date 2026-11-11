import { base44 } from '@/api/base44Client';

// All worker saves go through the server, which records history and recalculates readiness and score.
export const saveWorker = async (payload) => (await base44.functions.invoke('saveWorker', payload)).data;