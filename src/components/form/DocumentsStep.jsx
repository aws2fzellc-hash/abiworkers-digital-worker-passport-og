import { useState } from 'react';
import { Link2, Video } from 'lucide-react';
import { Input } from '@/components/ui/input';
import SmartUpload from '@/components/form/SmartUpload';
import { insideUAE } from '@/lib/passportSchema';

const TILES = [
  { key: 'passport_file', label: 'Passport photo page', kind: 'passport', hint: 'The page with your photo', required: true },
  { key: 'cv_file', label: 'CV or resume', kind: 'cv', hint: 'We add your work history and education for you', fillOnly: true },
  { key: 'visa_file', label: 'UAE visa', kind: 'visa', hint: 'Your visa page or e-visa', uae: true },
  { key: 'emirates_id_file', label: 'Emirates ID', kind: 'emirates_id', hint: 'The front of your Emirates ID', uae: true },
  { key: 'labour_card_file', label: 'Labour card', kind: 'labour_card', hint: 'Only if you have a UAE labour card', uae: true },
  { key: 'insurance_card_file', label: 'Health insurance card', kind: 'insurance_card', hint: 'Only if you have health insurance', uae: true },
];

export default function DocumentsStep({ data, onChange, onExtracted }) {
  const [mode, setMode] = useState(data.intro_video_link ? 'link' : 'upload');
  const tab = (on) => `h-10 flex-1 rounded-full text-sm font-medium transition-colors ${on ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`;

  return (
    <div className="space-y-5">
      <p className="rounded-2xl bg-primary/5 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
        Take a clear photo in good light. We read the details from your documents and fill in the form for you.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {TILES.filter((t) => !t.uae || insideUAE(data) || data[t.key]).map((t) => (
          <SmartUpload key={t.key} label={t.label} hint={t.hint} required={t.required} kind={t.kind}
            value={data[t.key]} onChange={(v) => onChange(t.key, v)}
            onExtracted={(fields) => onExtracted(fields, t.label.toLowerCase(), t.fillOnly)} />
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <SmartUpload label="Profile picture" hint="A clear photo of your face" image required
          value={data.profile_picture} onChange={(v) => onChange('profile_picture', v)} />
        <SmartUpload label="Full body picture" hint="Standing, full length" image required
          value={data.full_body_picture} onChange={(v) => onChange('full_body_picture', v)} />
      </div>

      <div className="rounded-2xl border border-border bg-background p-4">
        <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-muted-foreground">Introduction video <span className="normal-case tracking-normal">(optional)</span></p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Say your name, the work you can do and your years of experience. Upload a short video or paste a link.</p>
        <div className="mt-3 flex gap-1 rounded-full bg-muted p-1">
          <button type="button" onClick={() => setMode('upload')} className={tab(mode === 'upload')}><Video className="mr-1.5 inline h-3.5 w-3.5" /> Upload video</button>
          <button type="button" onClick={() => setMode('link')} className={tab(mode === 'link')}><Link2 className="mr-1.5 inline h-3.5 w-3.5" /> Paste a link</button>
        </div>
        <div className="mt-3">
          {mode === 'upload'
            ? <SmartUpload label="Video file" hint="About one minute is enough" video value={data.intro_video_file} onChange={(v) => onChange('intro_video_file', v)} />
            : <Input className="h-12 bg-card text-base" placeholder="https://…" value={data.intro_video_link || ''} onChange={(e) => onChange('intro_video_link', e.target.value)} />}
        </div>
      </div>
    </div>
  );
}