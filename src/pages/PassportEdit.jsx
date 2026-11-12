import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowDown, Loader2, Plus, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Loader from '@/components/Loader';
import SectionCard from '@/components/form/SectionCard';
import SectionForm from '@/components/form/SectionForm';
import DocumentsStep from '@/components/form/DocumentsStep';
import Declaration from '@/components/form/Declaration';
import useMe from '@/hooks/useMe';
import { useMyPassport, usePassport } from '@/hooks/usePassport';
import { saveWorker } from '@/lib/workerApi';
import { isStaff } from '@/lib/roles';
import { SECTIONS, sectionDone, sectionVisible, computeCompletion, fieldLabelFor, filled as hasValue } from '@/lib/passportSchema';

const SERVER_FIELDS = ['completion_percent', 'is_ready', 'marketability_score', 'marketability_breakdown', 'consent_accepted', 'consent_name', 'consent_timestamp'];

export default function PassportEdit() {
  const [params] = useSearchParams();
  const id = params.get('id');
  const target = params.get('section');
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: me } = useMe();
  const staff = isStaff(me);
  const mine = useMyPassport(!id && me && !staff ? me : null);
  const byId = usePassport(id);
  const passport = id ? byId.data : mine.data;

  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [filled, setFilled] = useState(null);
  const [revealed, setRevealed] = useState(() => new Set());
  const dirty = useRef({});
  const timer = useRef(null);
  const saveRef = useRef(null);
  const dataRef = useRef(null);
  dataRef.current = data;

  useEffect(() => { if (passport && !data) setData(passport); }, [passport, data]);
  const scrolled = useRef(false);
  useEffect(() => {
    if (!target || !data || scrolled.current) return;
    const el = document.getElementById(`section-${target}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      scrolled.current = true;
    }
  }, [target, data]);
  useEffect(() => () => {
    clearTimeout(timer.current);
    if (Object.keys(dirty.current).length) saveRef.current();
  }, []);

  if (me && staff && !id) return <Navigate to="/console" replace />;
  if (!data) return <Loader />;

  const save = async (extra = {}) => {
    const patch = { ...dirty.current, ...extra };
    if (!Object.keys(patch).length) return null;
    dirty.current = {};
    clearTimeout(timer.current);
    setSaving(true);
    setError('');
    try {
      const saved = await saveWorker({ action: 'profile', worker_id: data.id, patch });
      if (!saved || saved.error) throw new Error((saved && saved.error) || 'Save failed');
      const fromServer = {};
      for (const k of SERVER_FIELDS) if (saved.passport && k in saved.passport) fromServer[k] = saved.passport[k];
      setData((d) => ({ ...d, ...fromServer }));
      ['passport', 'myPassport', 'workers', 'workerCounts', 'history', 'readyPool', 'office', 'readyPool'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      return saved.passport;
    } catch (e) {
      dirty.current = { ...patch, ...dirty.current };
      setError(e.message || 'We could not save your changes. Please try again.');
      return null;
    } finally {
      setSaving(false);
      setPending(Object.keys(dirty.current).length > 0);
    }
  };
  saveRef.current = save;

  const schedule = () => {
    setPending(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => saveRef.current(), 1400);
  };
  const change = (key, val) => {
    setData((d) => ({ ...d, [key]: val }));
    dirty.current = { ...dirty.current, [key]: val };
    schedule();
  };
  // Lists (and everything from a CV) only fill what is still empty, so typed answers are never replaced.
  const mergeExtracted = (found, label, fillOnly) => {
    const cur = dataRef.current;
    const fields = Object.fromEntries(Object.entries(found || {}).filter(([k, v]) => !((fillOnly || Array.isArray(v)) && hasValue(cur[k]))));
    if (!Object.keys(fields).length) return;
    setData((d) => ({ ...d, ...fields }));
    dirty.current = { ...dirty.current, ...fields };
    setFilled({ label, keys: Object.keys(fields) });
    schedule();
  };
  const reveal = (sectionId) => setRevealed((r) => new Set(r).add(sectionId));
  const jump = (sectionId) => document.getElementById(`section-${sectionId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const sign = async () => {
    const saved = await save({ consent_accepted: true });
    if (saved) navigate(id ? `/console/worker/${id}` : '/');
  };

  const completion = computeCompletion(data, null);
  const shown = SECTIONS.filter((s) => sectionVisible(s, data, revealed));
  const numbers = Object.fromEntries(shown.map((s, i) => [s.id, String(i + 1).padStart(2, '0')]));
  const firstOpen = shown.find((s) => s.id !== 'declaration' && !sectionDone(s, data));

  return (
    <div className="mx-auto max-w-3xl pb-36 lg:pb-10">
      <header>
        <p className="text-[11px] uppercase tracking-[0.3em] text-accent">{id ? 'Applicant record' : 'Abiworkers · Digital Worker Passport'}</p>
        <h1 className="mt-3 font-heading text-3xl font-light sm:text-4xl">{id ? (data.full_name || 'Application') : 'My application'}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">One form, saved as you go. Only the questions that apply to you are shown.</p>
        <div className="mt-6 rounded-2xl border border-border bg-card p-5">
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-muted-foreground">Profile complete</span>
            <span className="font-heading text-2xl">{completion.percent}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-accent transition-all duration-700" style={{ width: `${completion.percent}%` }} />
          </div>
          {firstOpen && (
            <button onClick={() => jump(firstOpen.id)} className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
              Continue with {firstOpen.title.toLowerCase()} <ArrowDown className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {filled && (
        <div className="mt-4 flex gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-4 text-sm">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <div className="min-w-0 flex-1">
            <p className="font-medium">Filled from {filled.label}</p>
            <p className="mt-0.5 leading-relaxed text-muted-foreground">{filled.keys.map(fieldLabelFor).join(', ')}. Please check it is correct.</p>
          </div>
          <button aria-label="Dismiss" onClick={() => setFilled(null)} className="text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
        </div>
      )}

      <div className="mt-8 space-y-5">
        {SECTIONS.map((s) => {
          if (!sectionVisible(s, data, revealed)) {
            if (!s.revealLabel) return null;
            return (
              <button key={s.id} type="button" onClick={() => reveal(s.id)}
                className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-input bg-card/40 px-5 py-4 text-left text-sm text-muted-foreground transition-colors hover:border-primary hover:text-foreground">
                <Plus className="h-4 w-4 shrink-0" /> {s.revealLabel}
              </button>
            );
          }
          return (
            <SectionCard key={s.id} id={s.id} title={s.title} blurb={s.blurb} number={numbers[s.id]} done={sectionDone(s, data)} collapsible={!!s.collapsed}>
              {s.id === 'uploads' ? <DocumentsStep data={data} onChange={change} onExtracted={mergeExtracted} />
                : s.id === 'declaration' ? <Declaration data={data} readOnly={!!id} saving={saving} onSubmit={sign} />
                  : <SectionForm fields={s.fields} data={data} onChange={change} />}
            </SectionCard>
          );
        })}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 px-4 py-3 backdrop-blur lg:static lg:mt-6 lg:rounded-2xl lg:border lg:px-5">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <div className="min-w-0 flex-1 text-xs leading-snug">
            {error ? <span className="text-destructive">{error}</span>
              : saving ? <span className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving…</span>
                : pending ? <span className="text-muted-foreground">Not saved yet</span>
                  : <span className="text-muted-foreground">All changes saved</span>}
          </div>
          <Button className="h-12 rounded-full px-6" disabled={saving || !pending} onClick={() => save()}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save progress
          </Button>
        </div>
      </div>
    </div>
  );
}