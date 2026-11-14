import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import DateField from '@/components/form/DateField';
import { INTERVIEW_RESULTS, STAGE_KEYS } from '@/lib/candidateStage';

const label = 'block text-xs text-muted-foreground';
const input = 'mt-1 h-12 bg-card';

export default function CandidateStageForm({ candidate, onSave, onCancel }) {
  const [form, setForm] = useState(() => Object.fromEntries(STAGE_KEYS.map((k) => [k, candidate[k] ?? ''])));
  const [busy, setBusy] = useState(false);
  const set = (key) => (v) => setForm((f) => ({ ...f, [key]: v?.target ? v.target.value : v }));
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSave({ ...form, interview_result: form.interview_result || null, offer_salary: form.offer_salary === '' ? null : Number(form.offer_salary) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="w-full border-t border-border pt-4">
      <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">Interview</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className={label}>Date<div className="mt-1"><DateField value={form.interview_date} onChange={set('interview_date')} /></div></div>
        <label className={label}>Time<Input type="time" className={input} value={form.interview_time} onChange={set('interview_time')} /></label>
        <label className={label}>Interviewer<Input className={input} value={form.interviewer} onChange={set('interviewer')} /></label>
        <div className={label}>Result
          <Select value={form.interview_result || 'none'} onValueChange={(v) => set('interview_result')(v === 'none' ? '' : v)}>
            <SelectTrigger className={input}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Not set</SelectItem>
              {INTERVIEW_RESULTS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <label className={`${label} sm:col-span-2 lg:col-span-4`}>Feedback and next step<Input className={input} value={form.interview_notes} onChange={set('interview_notes')} /></label>
      </div>
      <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.2em] text-accent">Offer</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className={label}>Monthly salary offered (AED)<Input type="number" min="0" className={input} value={form.offer_salary} onChange={set('offer_salary')} /></label>
        <div className={label}>Offer date<div className="mt-1"><DateField value={form.offer_date} onChange={set('offer_date')} /></div></div>
        <label className={`${label} sm:col-span-2`}>Offer terms and notes<Input className={input} value={form.offer_notes} onChange={set('offer_notes')} /></label>
      </div>
      <div className="mt-5 flex gap-2">
        <Button type="submit" className="rounded-full px-6" disabled={busy}>Save details</Button>
        <Button type="button" variant="ghost" className="rounded-full" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}