import { useState } from 'react';
import { PHASES, phaseStatus, isPhaseDone, visaDaysLeft, abuDhabiInsuranceDays } from '@/lib/processTracker';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { saveWorker } from '@/lib/workerApi';

export default function ProcessTracker({ tracker = {}, role = 'admin', workerId, location, onSaved }) {
  const [editing, setEditing] = useState(null);
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);

  const canEdit = (owner) => role === 'admin' || role === owner;
  const visaLeft = visaDaysLeft(tracker);
  const adLeft = abuDhabiInsuranceDays(tracker, location);

  const savePhase = async (phaseId) => {
    setSaving(true);
    try {
      const next = {
        ...tracker,
        [phaseId]: {
          ...(tracker[phaseId] || {}),
          status: value,
          updated_at: new Date().toISOString(),
          ...(phaseId === 'visa' && value === 'Issued' ? { issued_at: new Date().toISOString() } : {}),
          ...(phaseId === 'arrival' && value === 'Arrived' ? { arrived_at: new Date().toISOString() } : {}),
        },
      };
      await saveWorker({ action: 'office', worker_id: workerId, patch: { process_tracker: next } });
      setEditing(null);
      onSaved?.();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="font-heading text-2xl font-light">Process Tracker</h2>
      <p className="text-sm text-muted-foreground">Step-by-step progress from medical to deployment and after.</p>

      {(visaLeft !== null || adLeft !== null) && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm">
          {visaLeft !== null && <p>Visa validity: {visaLeft > 0 ? `${visaLeft} days left` : 'Expired — re-issue needed'}</p>}
          {adLeft !== null && <p>Abu Dhabi insurance: {adLeft > 0 ? `${adLeft} days left` : 'Overdue — penalty risk'}</p>}
        </div>
      )}

      <div className="mt-6 space-y-3">
        {PHASES.map((p, i) => {
          const status = phaseStatus(tracker, p.id);
          const done = isPhaseDone(tracker, p.id);
          const editable = canEdit(p.owner) && workerId;

          return (
            <div key={p.id} className={`rounded-2xl border p-5 ${done ? 'border-primary/40 bg-primary/5' : 'border-border bg-card'}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">{i + 1}. {p.title}</p>
                  <p className="mt-1 font-medium">{status}</p>
                </div>
                {editable && editing !== p.id && (
                  <button type="button" className="text-xs text-primary underline" onClick={() => { setEditing(p.id); setValue(status); }}>
                    Update
                  </button>
                )}
              </div>
              {editing === p.id && (
                <div className="mt-3 flex gap-2">
                  <Select value={value} onValueChange={setValue}>
                    <SelectTrigger className="h-10 w-48"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(p.options || []).map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button size="sm" disabled={saving} onClick={() => savePhase(p.id)}>Save</Button>
                  <Button size="sm" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
