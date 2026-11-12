import { base44 } from '@/api/base44Client';

// Reads a private document and returns the application fields found on it.
export const readDocument = async (file_uri, kind) => {
  const res = await base44.functions.invoke('readDocument', { file_uri, kind });
  return (res.data && res.data.fields) || {};
};