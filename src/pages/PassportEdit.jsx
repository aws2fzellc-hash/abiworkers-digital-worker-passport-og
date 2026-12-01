import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowDown, CheckCircle2, Loader2, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Loader from '@/components/Loader';
import SectionCard from '@/components/form/SectionCard';
import SectionForm from '@/components/form/SectionForm';
import UploadTiles from '@/components/form/UploadTiles';
import VideoStep from '@/components/form/VideoStep';
import PassportReadCard from '@/components/form/PassportReadCard';
import CompletionChecklist from '@/components/form/CompletionChecklist';
import Declaration from '@/components/form/Declaration';
import PassportValidation from '@/components/form/PassportValidation';
import useMe from '@/hooks/useMe';
import { useMyPassport, usePassport } from '@/hooks/usePassport';
import { saveWorker } from '@/lib/workerApi';
import { isStaff } from '@/lib/roles';
import { useLanguage } from '@/lib/i18n';
import { SECTIONS, sectionDone, sectionBlocked, sectionVisible, fieldVisible, computeCompletion, fieldLabelFor, filled as hasValue } from '@/lib/passportSchema';

const SERVER_FIELDS = ['completion_percent', 'is_ready', 'marketability_score', 'marketability_breakdown', 'consent_accepted', 'consent_name', 'consent_timestamp'];

export default function PassportEdit() {
  const [params] = useSearchParams();
  const id = params.get('id');
  const target = params.get('section');
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: me } = useMe();
  const { t } = useLanguage();
  const staff = isStaff(me);
  const mine = useMyPassport(!id && me && !staff ? me : null);
  const byId = usePassport(id);
  const passport = id ? byId.data : mine.data;

  const [data, setData] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [filled, setFilled] = useState(null);
  const [open, setOpen] = useState(undefined);
  const dirty = useRef({});
  const timer = useRef(null);
  const saveRef = useRef(null);
  const dataRef = useRef(null);
  dataRef.current = data;

  useEffect(() => { if (passport && !data) setData(passport); }, [passport, data]);
  const scrolled = useRef(false);
  const startOpen = useRef(undefined);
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
      setFieldErrors({});
      const fromServer = {};
      for (const k of SERVER_FIELDS) if (saved.passport && k in saved.passport) fromServer[k] = saved.passport[k];
      setData((d) => ({ ...d, ...fromServer }));
      ['passport', 'myPassport', 'workers', 'workerCounts', 'history', 'readyPool', 'office', 'readyPool'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      return saved.passport;
    } catch (e) {
      const { consent_accepted, ...draft } = patch;
      dirty.current = { ...draft, ...dirty.current };
      const failure = e.response?.data;
      const errors = failure?.field_errors || {};
      setFieldErrors(errors);
      setError(failure?.error || e.message || 'We could not save your changes. Please try again.');
      if (consent_accepted) {
        const first = SECTIONS.find((section) => section.fields.some(({ key }) => errors[key]));
        if (first) go(first.id);
      }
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
  // Lists, CVs and replaced documents only fill what is still empty, so typed answers are never replaced.
  const mergeExtracted = (found, label, fillOnly, kind) => {
    const cur = dataRef.current;
    const fields = Object.fromEntries(Object.entries(found || {}).filter(([k, v]) => !((fillOnly || Array.isArray(v)) && hasValue(cur[k]))));
    if (!Object.keys(fields).length) return;
    setData((d) => ({ ...d, ...fields }));
    dirty.current = { ...dirty.current, ...fields };
    setFilled({ label, kind, keys: Object.keys(fields) });
    schedule();
  };
  const go = (sectionId) => {
    setOpen(sectionId);
    setTimeout(() => document.getElementById(`section-${sectionId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };
  const sign = async () => {
    const saved = await save({ consent_accepted: true });
    if (saved) navigate(id ? `/console/worker/${id}` : '/');
  };

  const completion = computeCompletion(data, null);
  const shown = SECTIONS.filter((s) => sectionVisible(s, data) && (!s.staffOnly || id));
  const firstOpen = shown.find((s) => sectionBlocked(s, data)) || (!data.consent_accepted && shown[shown.length - 1]) || null;
  // Picked once on load, so a step never closes itself while it is being filled in.
  if (startOpen.current === undefined) startOpen.current = target || (firstOpen && firstOpen.id) || null;
  const openId = open === undefined ? startOpen.current : open;
  const notice = filled && (filled.kind === 'passport' ? (
    <PassportReadCard data={data} onReview={() => { setFilled(null); go('personal'); }} />
  ) : (
    <div className="mb-5 flex gap-3 rounded-2xl border border-primary/40 bg-primary/10 p-4 text-sm">
      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{t('Filled from {x}', { x: t(filled.label).toLowerCase() })}</p>
        <p className="mt-0.5 leading-relaxed text-muted-foreground">{filled.keys.map((k) => t(fieldLabelFor(k))).join(', ')}. {t('Please check it is correct.')}</p>
      </div>
      <button aria-label={t('Dismiss')} onClick={() => setFilled(null)} className="text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
    </div>
  ));

  return (
    <div className="mx-auto max-w-3xl pb-36 lg:pb-10">
      <header>
        <p className="text-[11px] uppercase tracking-[0.3em] text-primary">{id ? 'Applicant record' : t('Abiworkers · Digital Worker Passport')}</p>
        <h1 className="mt-3 font-heading text-3xl font-light sm:text-4xl">{id ? (data.full_name || 'Application') : t('Welcome to Abiworkers Worker Passport')}</h1>
        {id ? (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">One step at a time, saved as you go. Finish a step and the next one opens.</p>
        ) : (
          <div className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
            <p className="text-foreground">{t('Complete your profile once and be considered for multiple opportunities through Abiworkers and its authorized partners.')}</p>
            <p>{t('Your information only needs to be submitted one time. Abiworkers will securely manage your Worker Passport for future job opportunities and matching.')}</p>
          </div>
        )}
        <div className="mt-6 rounded-2xl border border-border bg-card p-5">
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-muted-foreground">{t('Profile complete')}</span>
            <span className="font-heading text-2xl">{completion.percent}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${completion.percent}%` }} />
          </div>
          {firstOpen && (
            <button onClick={() => go(firstOpen.id)} className="mt-3 inline-flex items-center gap-2 text-left text-sm font-medium text-primary hover:underline">
              {t('Continue with {x}', { x: t(firstOpen.title).toLowerCase() })} <ArrowDown className="h-4 w-4 shrink-0" />
            </button>
          )}
          <CompletionChecklist data={data} onGo={go} />
        </div>
      </header>

      <div className="mt-6 space-y-3">
        {shown.map((s, i) => {
          const isOpen = openId === s.id;
          const tiles = s.fields.filter((x) => x.tile && fieldVisible(x, data));
          const rest = s.fields.filter((x) => !x.tile && !x.custom);
          const next = shown[i + 1];
          return (
            <SectionCard key={s.id} id={s.id} title={t(s.title)} blurb={t(s.blurb)} number={String(i + 1).padStart(2, '0')} done={sectionDone(s, data)}
              open={isOpen} onToggle={() => (isOpen ? setOpen(null) : go(s.id))}>
              {notice}
              <PassportValidation fields={s.fields} errors={fieldErrors} />
              {tiles.length > 0 && <UploadTiles tiles={tiles} data={data} onChange={change} onExtracted={mergeExtracted} />}
              {s.id === 'media' && <VideoStep data={data} onChange={change} />}
              {s.id === 'declaration'
                ? <Declaration data={data} readOnly={!!id} saving={saving} onSubmit={sign} />
                : rest.length > 0 && <div className={tiles.length ? 'mt-6' : ''}><SectionForm fields={rest} data={data} onChange={change} /></div>}
              {next && (
                <Button className="mt-7 h-12 w-full rounded-full" onClick={() => go(next.id)}>
                  {t(sectionBlocked(s, data) || sectionDone(s, data) ? 'Continue' : 'Skip for now')}
                </Button>
              )}
            </SectionCard>
          );
        })}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 px-4 py-3 backdrop-blur lg:sticky lg:bottom-4 lg:mt-6 lg:rounded-2xl lg:border lg:px-5">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <div className="min-w-0 flex-1 text-xs leading-snug">
            {error ? <span className="text-destructive" role="alert">{Object.keys(fieldErrors).length ? `${Object.keys(fieldErrors).map((key) => t(fieldLabelFor(key))).join(', ')}: ` : ''}{t(error)}</span>
              : saving ? <span className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" /> {t('Saving…')}</span>
                : pending ? <span className="text-muted-foreground">{t('Not saved yet')}</span>
                  : <span className="flex items-center gap-2 font-medium text-primary"><CheckCircle2 className="h-3.5 w-3.5" /> {t('All changes saved')}</span>}
          </div>
          <Button className="h-12 rounded-full px-6" disabled={saving || !pending} onClick={() => save()}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} {t('Save progress')}
          </Button>
        </div>
      </div>
    </div>
  );
}