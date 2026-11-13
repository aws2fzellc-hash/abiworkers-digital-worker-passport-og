import { useRef, useState } from 'react';
import { Camera, CheckCircle2, Loader2, Play, Sparkles, Upload } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import PrivateImage from '@/components/passport/PrivateImage';
import { readDocument } from '@/lib/documentOcr';
import { useLanguage } from '@/lib/i18n';

const READ_FAIL = 'We could not read this document. Please type the details yourself.';

export default function SmartUpload({ label, hint, value, onChange, onExtracted, kind, image = false, video = false, required = false }) {
  const { t } = useLanguage();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');
  const accept = video ? 'video/*' : image ? 'image/*' : 'image/*,application/pdf';

  const upload = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const replacing = !!value;
    setBusy(true);
    setError('');
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      onChange(file_uri);
      if (kind) {
        setReading(true);
        try {
          const fields = await readDocument(file_uri, kind);
          if (Object.keys(fields).length) onExtracted(fields, replacing);
          else setError(READ_FAIL);
        } catch {
          setError(READ_FAIL);
        } finally {
          setReading(false);
        }
      }
    } catch {
      setError('Upload failed. Please try again.');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  const view = async () => {
    const tab = window.open('', '_blank');
    const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: value });
    if (tab) tab.location = signed_url;
  };

  return (
    <div className="rounded-2xl border border-dashed border-input bg-card p-4">
      <input ref={input} type="file" accept={accept} className="hidden" onChange={upload} />
      <div className="flex items-start gap-3">
        {image && value
          ? <PrivateImage uri={value} alt={label} className="h-16 w-14 shrink-0 rounded-xl" />
          : (
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${value ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
              {value ? <CheckCircle2 className="h-5 w-5" /> : video ? <Play className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
            </span>
          )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium leading-snug">{label}{required && <span className="text-accent"> *</span>}</p>
          {hint && <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{hint}</p>}
          <p className="mt-2 text-xs">
            {busy ? <span className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" /> {t('Uploading…')}</span>
              : reading ? <span className="flex items-center gap-2 text-accent"><Sparkles className="h-3.5 w-3.5" /> {t('Reading your document…')}</span>
                : value ? <span className="font-medium text-primary">{t('On file')}</span>
                  : <span className="text-muted-foreground">{t('Not added yet')}</span>}
          </p>
          {error && <p className="mt-1 text-xs leading-snug text-destructive">{t(error)}</p>}
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <button type="button" disabled={busy} onClick={() => input.current && input.current.click()}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-muted px-4 text-sm font-medium transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-50">
          <Upload className="h-4 w-4" /> {t(value ? 'Replace' : video ? 'Upload video' : 'Upload or take photo')}
        </button>
        {value && !busy && (
          <button type="button" onClick={view} className="flex h-11 items-center rounded-full border border-border px-4 text-sm transition-colors hover:bg-muted">
            {t(video ? 'Play' : 'View')}
          </button>
        )}
      </div>
    </div>
  );
}