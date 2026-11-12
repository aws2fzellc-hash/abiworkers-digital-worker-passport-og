import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import MultiCheck from '@/components/form/MultiCheck';
import FileField from '@/components/form/FileField';
import ListField from '@/components/form/ListField';
import SkillsField from '@/components/form/SkillsField';
import ChildAges from '@/components/form/ChildAges';
import DateField from '@/components/form/DateField';
import SearchSelect from '@/components/form/SearchSelect';
import AgencySelect from '@/components/form/AgencySelect';
import { COUNTRIES } from '@/lib/countries';
import { useLanguage } from '@/lib/i18n';

const WIDE = ['textarea', 'multi', 'list', 'rating', 'childAges', 'switch'];
const inputClass = 'h-12 bg-card text-base';

function Control({ field, data, v, set, onChange }) {
  const { t, country } = useLanguage();
  switch (field.type) {
    // Shown in the applicant's language, saved in English.
    case 'country': return <SearchSelect value={country(v)} options={COUNTRIES.map((o) => ({ label: country(o.label), saved: o.label }))} onSelect={(o) => set(o.saved)} placeholder={t('Select country')} searchPlaceholder={t('Search countries…')} />;
    case 'agency': return <AgencySelect value={v} onChange={onChange} />;
    case 'select':
      return (
        <Select value={v || ''} onValueChange={set}>
          <SelectTrigger className={inputClass}><SelectValue placeholder={t('Select')} /></SelectTrigger>
          <SelectContent>{field.options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
        </Select>
      );
    case 'textarea': return <Textarea rows={3} className="bg-card text-base" value={v || ''} onChange={(e) => set(e.target.value)} />;
    case 'computed': return <Input readOnly className={`${inputClass} bg-muted`} value={field.compute(data)} />;
    case 'multi': return <MultiCheck options={field.options} value={v} onChange={set} />;
    case 'file': case 'image': return <FileField value={v} onChange={set} image={field.type === 'image'} />;
    case 'list': return <ListField field={field} value={v} onChange={set} />;
    case 'rating': return <SkillsField value={v} onChange={set} />;
    case 'childAges': return <ChildAges count={data.number_of_children} value={v} onChange={set} />;
    case 'switch': return <Switch checked={!!v} onCheckedChange={set} />;
    case 'date': return <DateField value={v} onChange={set} />;
    case 'number':
      return <Input type="number" inputMode="decimal" className={inputClass} value={v ?? ''} onChange={(e) => set(e.target.value === '' ? null : Number(e.target.value))} />;
    default:
      return <Input type="text" className={inputClass} value={v || ''} onChange={(e) => set(e.target.value)} />;
  }
}

export default function Field({ field, data, onChange }) {
  const { t } = useLanguage();
  const set = (val) => onChange(field.key, val);
  const label = (
    <span className="text-[11px] font-medium uppercase tracking-[0.15em] text-muted-foreground">
      {t(field.label)}{field.required && <span className="text-accent"> *</span>}
    </span>
  );
  if (field.type === 'switch') {
    return (
      <label className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card px-4 py-3 sm:col-span-2">
        {label}<Control field={field} data={data} v={data[field.key]} set={set} onChange={onChange} />
      </label>
    );
  }
  return (
    <div className={WIDE.includes(field.type) ? 'sm:col-span-2' : ''}>
      {label}
      <div className="mt-2"><Control field={field} data={data} v={data[field.key]} set={set} onChange={onChange} /></div>
    </div>
  );
}