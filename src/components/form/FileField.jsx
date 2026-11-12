import { useRef, useState } from 'react';
import { Upload, Loader2, CheckCircle2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import PrivateImage from '@/components/passport/PrivateImage';
import { useLanguage } from '@/lib/i18n';

export default function FileField({ value, onChange, image = false }) {
  const { t } = useLanguage();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      onChange(file_uri);
    } catch {
      setError('Upload failed. Please try again.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const view = async () => {
    const tab = window.open('', '_blank');
    const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: value });
    tab.location = signed_url;
  };

  return (
    <div className="rounded-2xl border border-dashed border-input bg-card p-4">
      <input ref={input} type="file" accept={image ? 'image/*' : 'image/*,application/pdf'} className="hidden" onChange={upload} />
      <div className="flex items-center gap-4">
        {image && value && <PrivateImage uri={value} alt="Uploaded" className="h-16 w-14 rounded-xl" />}
        <div className="min-w-0 flex-1 text-sm">
          {busy ? <span className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> {t('Uploading…')}</span>
            : value ? <span className="flex items-center gap-2 text-primary"><CheckCircle2 className="h-4 w-4" /> {t('On file')}</span>
            : <span className="text-muted-foreground">{t(image ? 'No photo yet' : 'No file yet')}</span>}
          {error && <p className="mt-1 text-xs text-destructive">{t(error)}</p>}
        </div>
        {value && !busy && <button type="button" onClick={view} className="text-sm underline underline-offset-4">{t('View')}</button>}
        <button type="button" disabled={busy} onClick={() => input.current.click()} className="flex items-center gap-2 rounded-full bg-muted px-4 py-2.5 text-sm font-medium transition-colors hover:bg-primary hover:text-primary-foreground">
          <Upload className="h-4 w-4" /> {t(value ? 'Replace' : 'Upload')}
        </button>
      </div>
    </div>
  );
}