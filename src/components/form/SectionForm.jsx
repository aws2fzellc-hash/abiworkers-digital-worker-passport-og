import Field from '@/components/form/Field';

export default function SectionForm({ fields, data, onChange, canAdmin = true }) {
  const shown = fields.filter((f) => (!f.showIf || f.showIf(data)) && (!f.adminOnly || canAdmin));
  return (
    <div className="grid gap-x-6 gap-y-6 sm:grid-cols-2">
      {shown.map((f) => <Field key={f.key} field={f} data={data} onChange={onChange} />)}
    </div>
  );
}