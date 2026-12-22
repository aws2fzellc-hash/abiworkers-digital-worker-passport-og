import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SectionForm from '@/components/form/SectionForm';
import { OFFICE_SECTIONS } from '@/lib/passportSchema';
import { saveWorker } from '@/lib/workerApi';
import { base44 } from '@/api/base44Client';
import { canMoveTo } from '@/lib/statusRules';

const NOTIFY_STATUSES = ['Under Review', 'Rejected', 'Selected', 'Hired', 'Deployed'];

export default function OfficePanel({ passport, office, me, canAdmin }) {
  const qc = useQueryClient();
  const isAdmin = canAdmin || (me?.role === 'admin' && me?.staff_type === 'admin');
  const [data, setData] = useState(office || { status: 'Available' });
  const [dirty, setDirty] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const verificationChanged = 'documents_verified' in dirty && dirty.documents_verified !== office?.documents_verified;
  const change = (key, val) => { setSaved(false); setData((d) => ({ ...d, [key]: val })); setDirty((d) => ({ ...d, [key]: val })); };

  const save = async () => {
    setError('');
    const fromStatus = office?.status || 'Available';
    if (dirty.status && !canMoveTo(fromStatus, dirty.status, isAdmin)) {
      setError(`Cannot move from ${fromStatus} to ${dirty.status}. Contact an admin for override.`);
      return;
    }
    setSaving(true);
    try {
      await saveWorker({ action: 'office', worker_id: passport.id, patch: dirty });
      if (dirty.status && dirty.status !== fromStatus && NOTIFY_STATUSES.includes(dirty.status)) {
        base44.functions.invoke('notifyStatusChange', {
          worker_id: passport.id,
          from_status: fromStatus,
          to_status: dirty.status,
        }).catch(() => {});
      }
      setDirty({});
      setSaved(true);
      ['office', 'workers', 'passport', 'workerCounts', 'history', 'readyPool'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <h2 className="font-heading text-2xl font-light">Office record</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Application status, medical, package, salary, MOL, visa, and deployment. {!canAdmin && 'Approval and sharing are reserved for admins.'}
      </p>
      <div className="mt-5 space-y-4">
        {OFFICE_SECTIONS.map((s) => (
          <div key={s.id} id={`office-${s.id}`} className="scroll-mt-24 rounded-3xl border border-border bg-card/60 p-6">
            <h3 className="mb-5 text-[11px] font-medium uppercase tracking-[0.2em] text-accent">{s.title}</h3>
            <SectionForm fields={s.fields} data={data} onChange={change} canAdmin={canAdmin} />
          </div>
        ))}
      </div>
      {office?.approved_by && <p className="mt-4 text-xs text-muted-foreground">Reviewed by {office.approved_by}</p>}
      {verificationChanged && !dirty.remarks?.trim() && <p className="mt-4 text-sm text-muted-foreground">Enter the reason for changing document verification in Remarks.</p>}
      {error && <p className="mt-4 text-sm text-destructive" role="alert">{error}</p>}
      <Button className="mt-6 h-12 rounded-full px-8" disabled={saving || Object.keys(dirty).length === 0} onClick={save}>
        {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : saved ? <Check className="mr-2 h-4 w-4" /> : null}
        {saved ? 'Saved' : 'Save office record'}
      </Button>
    </section>
  );
}
