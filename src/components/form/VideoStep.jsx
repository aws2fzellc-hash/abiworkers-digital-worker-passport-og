import { useState } from 'react';
import { Link2, Video } from 'lucide-react';
import { Input } from '@/components/ui/input';
import SmartUpload from '@/components/form/SmartUpload';
import { useLanguage } from '@/lib/i18n';

export default function VideoStep({ data, onChange }) {
  const { t } = useLanguage();
  const [mode, setMode] = useState(data.intro_video_link ? 'link' : 'upload');
  const tab = (on) => `h-10 flex-1 rounded-full text-sm font-medium transition-colors ${on ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`;

  return (
    <div className="mt-4 rounded-2xl border border-border bg-background p-4">
      <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-muted-foreground">{t('Introduction video')} <span className="normal-case tracking-normal">{t('(optional)')}</span></p>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t('Say your name, the work you can do and your years of experience. Upload a short video or paste a link.')}</p>
      <div className="mt-3 flex gap-1 rounded-full bg-muted p-1">
        <button type="button" onClick={() => setMode('upload')} className={tab(mode === 'upload')}><Video className="mr-1.5 inline h-3.5 w-3.5" /> {t('Upload video')}</button>
        <button type="button" onClick={() => setMode('link')} className={tab(mode === 'link')}><Link2 className="mr-1.5 inline h-3.5 w-3.5" /> {t('Paste a link')}</button>
      </div>
      <div className="mt-3">
        {mode === 'upload'
          ? <SmartUpload label={t('Video file')} hint={t('About one minute is enough')} video value={data.intro_video_file} onChange={(v) => onChange('intro_video_file', v)} />
          : <Input className="h-12 bg-card text-base" placeholder="https://…" value={data.intro_video_link || ''} onChange={(e) => onChange('intro_video_link', e.target.value)} />}
      </div>
    </div>
  );
}