import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

// Private files need a short-lived signed link, so the signed URL is used as-is.
export default function PrivateImage({ uri, alt, className = '' }) {
  const { data } = useQuery({
    queryKey: ['signed', uri],
    enabled: !!uri,
    staleTime: 4 * 60 * 1000,
    queryFn: async () => (await base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri })).signed_url,
  });
  if (!data) return <div className={`${className} animate-pulse bg-muted`} />;
  return <img src={data} alt={alt} className={`${className} object-cover`} />;
}