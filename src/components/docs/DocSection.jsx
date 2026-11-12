import { SKILLS, SKILL_LEVELS, formatValue } from '@/lib/passportSchema';
import { useLanguage } from '@/lib/i18n';

const visible = (f, data) => !f.showIf || f.showIf(data);

function Rows({ fields, data, t, country }) {
  const rows = fields.filter((f) => visible(f, data) && !['list', 'rating'].includes(f.type)).map((f) => [t(f.label), f.type === 'country' ? country(data[f.key]) || '' : formatValue(f, data)]).filter(([, v]) => v !== '');
  if (!rows.length) return null;
  return (
    <dl className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3">
      {rows.map(([label, value]) => (
        <div key={label} className="break-inside-avoid">
          <dt className="text-[9px] uppercase tracking-[0.18em] text-neutral-500">{label}</dt>
          <dd className="mt-0.5 whitespace-pre-line text-[13px]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function DocSection({ section, data }) {
  const lists = section.fields.filter((f) => f.type === 'list' && data[f.key]?.length);
  const rated = section.fields.some((f) => f.type === 'rating') ? SKILLS.filter((s) => data.skills?.[s] > 0) : [];
  const { t, country } = useLanguage();
  const rows = Rows({ fields: section.fields, data, t, country });
  if (!rows && !lists.length && !rated.length) return null;
  return (
    <section className="break-inside-avoid border-t border-neutral-200 py-6">
      <h2 className="mb-4 font-heading text-lg">{t(section.title)}</h2>
      {rated.length > 0 && (
        <div className="mb-4 grid grid-cols-2 gap-x-8 gap-y-2 sm:grid-cols-3">
          {rated.map((s) => <p key={s} className="flex justify-between text-[13px]"><span>{s}</span><span className="text-neutral-500">{SKILL_LEVELS[data.skills[s]]}</span></p>)}
        </div>
      )}
      {rows}
      {lists.map((list) => (
        <div key={list.key} className="space-y-4">
          {data[list.key].map((item, i) => (
            <div key={i} className="rounded-lg bg-neutral-50 p-4 print:bg-transparent print:p-0"><Rows fields={list.item} data={item} t={t} country={country} /></div>
          ))}
        </div>
      ))}
    </section>
  );
}