import { Check } from 'lucide-react';

export default function MultiCheck({ options, value, onChange }) {
  const selected = value || [];
  const toggle = (o) => onChange(selected.includes(o) ? selected.filter((x) => x !== o) : [...selected, o]);
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = selected.includes(o);
        return (
          <button key={o} type="button" onClick={() => toggle(o)}
            className={`flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-sm transition-colors ${on ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:border-primary/40'}`}>
            {on && <Check className="h-3.5 w-3.5" />}{o}
          </button>
        );
      })}
    </div>
  );
}