import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2, Check } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import SectionForm from '@/components/form/SectionForm';
import { OFFICE_SECTIONS, totalSalary, computeCompletion } from '@/lib/passportSchema';
import { logChanges } from '@/lib/audit';

const O = base44.entities.WorkerOffice;

export default function OfficePanel({ passport, office, me, canAdmin }) {
  const qc = useQueryClient();
  const [data, setData] = useState(office || { status: 'Available' });
  const [dirty, setDirty] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const change = (key, val) => { setSaved(false); setData((d) => ({ ...d, [key]: val })); setDirty((d) => ({ ...d, [key]: val })); };

  const save = async () => {
    const patch = { ...dirty, total_salary: totalSalary(data) };
    if (dirty.approved) Object.assign(patch, { approved_by: me.email, approved_date: new Date().toISOString() });
    setSaving(true);
    try {
      if (office) await O.update(office.id, patch);
      else await O.create({ status: 'Available', ...patch, worker_id: passport.id, applicant_user_id: passport.created_by_id });
      await logChanges({ me, workerId: passport.id, workerName: passport.full_name, area: 'Office record', before: office || {}, patch });
      if ('documents_verified' in dirty) {
        const { isReady } = computeCompletion(passport, { documents_verified: data.documents_verified });
        await base44.entities.WorkerPassport.update(passport.id, { is_ready: isReady });
      }
      setDirty({});
      setSaved(true);
      ['office', 'workers', 'passport', 'workerCounts', 'history', 'readyPool'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <h2 className="font-heading text-2xl font-light">Office record</h2>
      <p className="mt-1 text-sm text-muted-foreground">Managed by Abiworkers staff. {!canAdmin && 'Approval and sharing are reserved for admins.'}</p>
      <div className="mt-5 space-y-4">
        {OFFICE_SECTIONS.map((s) => (
          <div key={s.id} className="rounded-3xl border border-border bg-card/60 p-6">
            <h3 className="mb-5 text-[11px] font-medium uppercase tracking-[0.2em] text-accent">{s.title}</h3>
            <SectionForm fields={s.fields} data={data} onChange={change} canAdmin={canAdmin} />
          </div>
        ))}
      </div>
      {data.approved && data.approved_by && <p className="mt-4 text-xs text-muted-foreground">Approved by {data.approved_by}</p>}
      <Button className="mt-6 h-12 rounded-full px-8" disabled={saving || Object.keys(dirty).length === 0} onClick={save}>
        {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : saved ? <Check className="mr-2 h-4 w-4" /> : null}
        {saved ? 'Saved' : 'Save office record'}
      </Button>
    </section>
  );
}