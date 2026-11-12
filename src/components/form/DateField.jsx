import { useRef } from 'react';
import { CalendarDays, X } from 'lucide-react';
import { formatDate } from '@/lib/passportSchema';

// Shows and enters dates as DD/MM/YYYY, opening the phone's own date picker.
export default function DateField({ value, onChange }) {
  const input = useRef(null);
  const iso = /^\d{4}-\d{2}-\d{2}/.test(value || '') ? String(value).slice(0, 10) : '';
  const open = () => {
    const el = input.current;
    if (!el) return;
    if (typeof el.showPicker === 'function') {
      try { el.showPicker(); return; } catch { /* fall through */ }
    }
    el.focus();
  };
  return (
    <div className="relative">
      <button type="button" onClick={open} className="flex h-12 w-full items-center justify-between rounded-md border border-input bg-card px-3 text-left text-base">
        <span className={iso ? 'font-medium tracking-wide' : 'text-muted-foreground'}>{iso ? formatDate(iso) : 'DD/MM/YYYY'}</span>
        <CalendarDays className="h-4 w-4 shrink-0 text-muted-foreground" />
      </button>
      <input ref={input} type="date" value={iso} onChange={(e) => onChange(e.target.value)} tabIndex={-1} aria-label="Date"
        className="absolute inset-0 h-full w-full cursor-pointer rounded-md opacity-0" />
      {iso && (
        <button type="button" aria-label="Clear date" onClick={() => onChange('')}
          className="absolute right-9 top-1/2 z-10 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:text-destructive">
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}