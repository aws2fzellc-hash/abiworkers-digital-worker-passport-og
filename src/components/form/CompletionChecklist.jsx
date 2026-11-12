import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

const ITEMS = [
  ['passport', 'Passport uploaded', 'Upload passport', (d) => !!d.passport_file],
  ['experience', 'Work experience completed', 'Add work experience', (d) => (d.work_experience || []).length > 0],
  ['media', 'Profile photo uploaded', 'Upload profile photo', (d) => !!d.profile_picture],
  ['media', 'Full body photo uploaded', 'Upload full body photo', (d) => !!d.full_body_picture],
  ['media', 'Intro video added', 'Upload intro video', (d) => !!(d.intro_video_file || d.intro_video_link)],
  ['declaration', 'Declaration signed', 'Sign the declaration', (d) => !!d.consent_accepted],
];

// The key things employers look for, each one a shortcut to its step.
export default function CompletionChecklist({ data, onGo }) {
  const { t } = useLanguage();
  return (
    <ul className="mt-4 space-y-1 border-t border-border pt-3">
      {ITEMS.map(([section, doneLabel, todoLabel, isDone]) => {
        const done = isDone(data);
        return (
          <li key={todoLabel}>
            <button type="button" onClick={() => onGo(section)} className="flex min-h-9 w-full items-center gap-3 text-left text-sm">
              {done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" /> : <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" />}
              <span className={done ? 'text-muted-foreground' : 'font-medium'}>{t(done ? doneLabel : todoLabel)}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}