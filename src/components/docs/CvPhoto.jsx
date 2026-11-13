import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const toDataUrl = (blob) => new Promise((resolve) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.readAsDataURL(blob);
});

// The CV photo is loaded into the page itself, so it also appears in the printed and downloaded PDF.
export default function CvPhoto({ uri, label = 'Profile photo' }) {
  const { data } = useQuery({
    queryKey: ['cvPhoto', uri],
    staleTime: Infinity,
    queryFn: async () => {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri });
      return toDataUrl(await (await fetch(signed_url)).blob());
    },
  });
  return (
    <div role="img" aria-label={label} style={data ? { backgroundImage: `url(${data})` } : undefined}
      className="mx-auto h-44 w-36 rounded-2xl border-2 border-primary bg-secondary-foreground/10 bg-cover bg-center [-webkit-print-color-adjust:exact] [print-color-adjust:exact]" />
  );
}