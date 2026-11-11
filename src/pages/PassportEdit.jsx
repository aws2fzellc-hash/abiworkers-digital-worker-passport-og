import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Check, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import Loader from '@/components/Loader';
import SectionForm from '@/components/form/SectionForm';
import Declaration from '@/components/form/Declaration';
import useMe from '@/hooks/useMe';
import { useMyPassport, usePassport, useOffice } from '@/hooks/usePassport';
import { logChanges } from '@/lib/audit';
import { isStaff } from '@/lib/roles';
import { SECTIONS, computeCompletion, sectionDone } from '@/lib/passportSchema';

export default function PassportEdit() {
  const [params, setParams] = useSearchParams();
  const id = params.get('id');
  const step = Math.max(0, Math.min(Number(params.get('step')) || 0, SECTIONS.length - 1));
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: me } = useMe();
  const staff = isStaff(me);
  const mine = useMyPassport(!id && me && !staff ? me : null);
  const byId = usePassport(id);
  const passport = id ? byId.data : mine.data;
  const [data, setData] = useState(null);
  const [dirty, setDirty] = useState({});
  const [saving, setSaving] = useState(false);

  const office = useOffice(passport?.id);
  const baseline = useRef(null);

  useEffect(() => { if (passport && !data) { setData(passport); baseline.current = passport; } }, [passport, data]);

  if (me && staff && !id) return <Navigate to="/console" replace />;
  if (!data || !me || office.isLoading) return <Loader />;

  const section = SECTIONS[step];
  const isLast = step === SECTIONS.length - 1;
  const home = id ? `/console/worker/${id}` : '/';
  const change = (key, val) => { setData((d) => ({ ...d, [key]: val })); setDirty((d) => ({ ...d, [key]: val })); };
  const goTo = (i) => { setParams({ ...(id ? { id } : {}), step: String(i) }); window.scrollTo(0, 0); };

  const save = async (extra = {}) => {
    const next = { ...data, ...extra };
    const c = computeCompletion(next, office.data);
    const patch = { ...dirty, ...extra, completion_percent: c.percent, is_ready: c.isReady, name_search: (next.full_name || '').toLowerCase() };
    setSaving(true);
    try {
      await base44.entities.WorkerPassport.update(data.id, patch);
      await logChanges({ me, workerId: data.id, workerName: next.full_name, area: 'Profile', before: baseline.current, patch });
      baseline.current = { ...next, ...patch };
      setData({ ...next, ...patch });
      setDirty({});
      ['passport', 'myPassport', 'workers', 'workerCounts', 'history', 'readyPool'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
    } finally {
      setSaving(false);
    }
  };
  const next = async () => { await save(); if (isLast) navigate(home); else goTo(step + 1); };
  const sign = async () => {
    await save({ consent_accepted: true, consent_name: data.full_name, consent_timestamp: new Date().toISOString() });
    navigate(home);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
      <aside className="hidden lg:block">
        <ol className="sticky top-36 space-y-1">
          {SECTIONS.map((s, i) => (
            <li key={s.id}>
              <button onClick={() => goTo(i)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors ${i === step ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
                <span className="w-5 text-xs">{sectionDone(s, data) ? <Check className="h-3.5 w-3.5" /> : String(i + 1).padStart(2, '0')}</span>
                {s.title}
              </button>
            </li>
          ))}
        </ol>
      </aside>
      <div className="pb-28 lg:pb-0">
        <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Step {String(step + 1).padStart(2, '0')} of {SECTIONS.length}</p>
        <h1 className="mt-3 font-heading text-3xl font-light sm:text-4xl">{section.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{section.blurb}</p>
        <div className="mt-5 h-1 overflow-hidden rounded-full bg-muted lg:hidden">
          <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${((step + 1) / SECTIONS.length) * 100}%` }} />
        </div>
        <div className="mt-8">
          {section.id === 'declaration'
            ? <Declaration data={data} readOnly={!!id} saving={saving} onSubmit={sign} />
            : <SectionForm fields={section.fields} data={data} onChange={change} />}
        </div>
        <div className="fixed inset-x-0 bottom-0 z-20 flex gap-3 border-t border-border bg-background/95 p-4 backdrop-blur lg:static lg:mt-10 lg:border-0 lg:bg-transparent lg:p-0">
          <Button variant="outline" className="h-12 rounded-full px-5" disabled={saving} onClick={() => (step === 0 ? navigate(home) : goTo(step - 1))}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          <Button className="h-12 flex-1 rounded-full lg:flex-none lg:px-8" disabled={saving} onClick={next}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {isLast ? 'Save and finish' : 'Save and continue'} {!isLast && <ArrowRight className="ml-2 h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}