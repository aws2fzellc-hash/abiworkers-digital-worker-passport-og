import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import SkillRatingRow from '@/components/console/SkillRatingRow';
import { SKILLS, SKILL_LEVELS } from '@/lib/passportSchema';
import { saveWorker } from '@/lib/workerApi';

const METHODS = ['Interview', 'Practical Test', 'Reference Check', 'Certificate Review'];
const A = base44.entities.SkillAssessment;

export default function SkillAssessmentPanel({ passport, me }) {
  const qc = useQueryClient();
  const queryKey = ['skillAssessment', passport.id];
  const latest = useQuery({ queryKey, queryFn: async () => (await A.filter({ worker_id: passport.id }, { sort: '-created_date', limit: 1 })).items[0] || null });
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  if (latest.isLoading) return null;

  const form = draft || { skills: latest.data?.skills || {}, method: '', notes: '' };
  const set = (patch) => setDraft({ ...form, ...patch });
  const save = async () => {
    setBusy(true);
    try {
      await A.create({ worker_id: passport.id, worker_name: passport.full_name, skills: form.skills, method: form.method, notes: form.notes, assessor_name: me.full_name || me.email });
      await saveWorker({ action: 'assess', worker_id: passport.id });
      await qc.invalidateQueries({ queryKey });
      ['passport', 'workers', 'history', 'readyPool', 'jobMatches'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      setDraft(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-3xl border border-border bg-card p-6">
      <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">Skills assessment</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {latest.data
          ? `Last verified by ${latest.data.assessor_name} on ${format(new Date(latest.data.created_date), 'dd/MM/yyyy')} · ${latest.data.method}${latest.data.notes ? ` · ${latest.data.notes}` : ''}`
          : 'Not verified yet. Ratings below are what staff confirmed, not what the applicant entered.'}
      </p>
      <p className="mt-2 text-sm text-muted-foreground">Verified ratings replace the applicant's own ratings in job matching and the marketability score.</p>
      <p className="mt-3 text-xs text-muted-foreground">{SKILL_LEVELS.map((l, i) => `${i} = ${l}`).join('  ·  ')}</p>
      <div className="mt-3 divide-y divide-border rounded-2xl border border-border">
        {SKILLS.map((skill) => (
          <SkillRatingRow key={skill} skill={skill} self={passport.skills?.[skill]} value={form.skills[skill]} onChange={(n) => set({ skills: { ...form.skills, [skill]: n } })} />
        ))}
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-[14rem_1fr]">
        <Select value={form.method} onValueChange={(method) => set({ method })}>
          <SelectTrigger className="h-11"><SelectValue placeholder="How was it verified?" /></SelectTrigger>
          <SelectContent>{METHODS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
        </Select>
        <Textarea rows={1} placeholder="Notes or evidence (optional)" value={form.notes} onChange={(e) => set({ notes: e.target.value })} />
      </div>
      <Button className="mt-5 h-11 rounded-full px-8" disabled={busy || !form.method || Object.keys(form.skills).length === 0} onClick={save}>Save assessment</Button>
    </section>
  );
}