import { useState } from 'react';
import { PHASES, phaseStatus, isPhaseDone, visaDaysLeft, abuDhabiInsuranceDays } from '@/lib/processTracker';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { saveWorker } from '@/lib/workerApi';

const PHASE_DESC = {
  medical: 'Medical check in the Philippines. Only “Fit to Work” can proceed.',
  selection: 'Abiworkers matches you to a job order.',
  tesda: 'Required training for first-timers (skipped if you have GCC experience).',
  visa: 'Employer issues the work visa. Starts the 60-day countdown.',
  embassy: 'Contract is verified and sent to the recruitment agency.',
  pdos: 'Pre-departure orientation and OWWA membership.',
  oec: 'Overseas Employment Certificate is issued.',
  ticket: 'Flight is booked and you are ready to leave.',
  arrival: 'You have arrived in the UAE.',
  uae_onboarding: 'Medical, Emirates ID, insurance, and residency in the UAE.',
  employment: 'Active work — salary, day off, and contract monitoring.',
  end: 'Contract finished or ended. Benefits and clearance.',
};

export default function ProcessTracker({ tracker = {}, role = 'admin', workerId, location, onSaved }) {
  const [editing, setEditing] = useState(null);
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [dispute, setDispute] = useState({ ref: '', date: '', status: 'Open', notes: '' });

  const canEdit = (owner) => role === 'admin' || role === owner;
  const canLogDispute = role === 'admin' || role === 'seller';
  const visaLeft = visaDaysLeft(tracker);
  const adLeft = abuDhabiInsuranceDays(tracker, location);
  const payment = tracker.payment || { first_50: 'Pending', second_50: 'Pending' };
  const disputes = tracker.disputes || [];

  const alerts = [];
  if (visaLeft !== null) {
    alerts.push(visaLeft > 7 ? `Visa: ${visaLeft} days left` : visaLeft > 0 ? `Urgent — Visa expires in ${visaLeft} days` : 'Visa expired — re-issue needed');
  }
  if (adLeft !== null) {
    alerts.push(adLeft > 3 ? `Abu Dhabi insurance: ${adLeft} days left` : adLeft > 0 ? `Urgent — Insurance due in ${adLeft} days` : 'Insurance overdue — penalty risk');
  }

  const savePhase = async (phaseId, extra = {}) => {
    setSaving(true);
    try {
      const next = {
        ...tracker,
        [phaseId]: {
          ...(tracker[phaseId] || {}),
          status: value,
          updated_at: new Date().toISOString(),
          ...extra,
        },
      };
      await saveWorker({ action: 'office', worker_id: workerId, patch: { process_tracker: next } });
      setEditing(null);
      onSaved?.();
    } finally {
      setSaving(false);
    }
  };

  const savePayment = async (key, status) => {
    const next = { ...tracker, payment: { ...payment, [key]: status } };
    await saveWorker({ action: 'office', worker_id: workerId, patch: { process_tracker: next } });
    onSaved?.();
  };

  const saveDispute = async () => {
    if (!dispute.ref.trim()) return;
    const next = {
      ...tracker,
      disputes: [...disputes, { ...dispute, logged_at: new Date().toISOString(), logged_by: role }],
    };
    await saveWorker({ action: 'office', worker_id: workerId, patch: { process_tracker: next } });
    setDispute({ ref: '', date: '', status: 'Open', notes: '' });
    setShowDisputeForm(false);
    onSaved?.();
  };

  return (
    <div className="space-y-4">
      <h2 className="font-heading text-2xl font-light">Process Tracker</h2>
      <p className="text-sm text-muted-foreground">Your step-by-step journey from application to deployment and after.</p>

      {alerts.length > 0 && (
        <div className="rounded-2xl border border-amber-400 bg-amber-50 p-4 text-sm space-y-1">
          {alerts.map((a, i) => <p key={i} className="font-medium text-amber-900">{a}</p>)}
        </div>
      )}

      {(role === 'admin' || role === 'employer') && (
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Payment (Recruitment Fee)</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium">50% before deployment</p>
              <p className="text-xs text-muted-foreground">{payment.first_50}</p>
              {role === 'admin' && (
                <div className="mt-2 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => savePayment('first_50', 'Paid')}>Mark Paid</Button>
                  <Button size="sm" variant="outline" onClick={() => savePayment('first_50', 'Pending')}>Pending</Button>
                </div>
              )}
            </div>
            <div>
              <p className="text-sm font-medium">50% after 48h arrival</p>
              <p className="text-xs text-muted-foreground">{payment.second_50}</p>
              {role === 'admin' && (
                <div className="mt-2 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => savePayment('second_50', 'Paid')}>Mark Paid</Button>
                  <Button size="sm" variant="outline" onClick={() => savePayment('second_50', 'Pending')}>Pending</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Dispute Log */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Dispute Log (MOHRE / Issues)</p>
          {canLogDispute && !showDisputeForm && (
            <Button size="sm" variant="outline" onClick={() => setShowDisputeForm(true)}>Add entry</Button>
          )}
        </div>
        {disputes.length === 0 && <p className="mt-3 text-sm text-muted-foreground">No disputes recorded.</p>}
        <div className="mt-3 space-y-3">
          {disputes.map((d, i) => (
            <div key={i} className="rounded-xl border border-border p-3 text-sm">
              <p className="font-medium">Ref: {d.ref} · {d.status}</p>
              <p className="text-xs text-muted-foreground">{d.date || 'No date'} · Logged by {d.logged_by}</p>
              {d.notes && <p className="mt-1">{d.notes}</p>}
            </div>
          ))}
        </div>
        {showDisputeForm && (
          <div className="mt-4 space-y-3">
            <Input placeholder="MOHRE reference number" value={dispute.ref} onChange={(e) => setDispute({ ...dispute, ref: e.target.value })} />
            <Input type="date" value={dispute.date} onChange={(e) => setDispute({ ...dispute, date: e.target.value })} />
            <Select value={dispute.status} onValueChange={(v) => setDispute({ ...dispute, status: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Open">Open</SelectItem>
                <SelectItem value="Settled">Settled</SelectItem>
                <SelectItem value="MOHRE Decision">MOHRE Decision</SelectItem>
                <SelectItem value="Referred to Court">Referred to Court</SelectItem>
                <SelectItem value="Closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            <Textarea placeholder="Notes / outcome" value={dispute.notes} onChange={(e) => setDispute({ ...dispute, notes: e.target.value })} />
            <div className="flex gap-2">
              <Button size="sm" onClick={saveDispute}>Save</Button>
              <Button size="sm" variant="outline" onClick={() => setShowDisputeForm(false)}>Cancel</Button>
            </div>
          </div>
        )}
      </div>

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
                  <p className="mt-1 text-xs text-muted-foreground">{PHASE_DESC[p.id]}</p>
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
                  <Button size="sm" disabled={saving} onClick={() => savePhase(p.id, p.id === 'visa' && value === 'Issued' ? { issued_at: new Date().toISOString() } : p.id === 'arrival' && value === 'Arrived' ? { arrived_at: new Date().toISOString() } : {})}>Save</Button>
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
