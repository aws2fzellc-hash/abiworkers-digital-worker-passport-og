import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Field from '@/components/form/Field';
import { useLanguage } from '@/lib/i18n';

export default function ListField({ field, value, onChange }) {
  const { t } = useLanguage();
  const items = value || [];
  const update = (i, key, val) => onChange(items.map((it, j) => (j === i ? { ...it, [key]: val } : it)));
  return (
    <div className="space-y-4">
      {items.map((item, i) => (
        <div key={i} className="rounded-2xl border border-border bg-background p-5">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-heading text-lg">No. {i + 1}</span>
            <button type="button" aria-label={t('Remove')} onClick={() => onChange(items.filter((_, j) => j !== i))} className="text-muted-foreground transition-colors hover:text-destructive">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {field.item.map((sub) => <Field key={sub.key} field={sub} data={item} onChange={(key, val) => update(i, key, val)} />)}
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" className="h-12 w-full rounded-full border-dashed" onClick={() => onChange([...items, {}])}>
        <Plus className="mr-2 h-4 w-4" /> {t(field.addLabel)}
      </Button>
    </div>
  );
}