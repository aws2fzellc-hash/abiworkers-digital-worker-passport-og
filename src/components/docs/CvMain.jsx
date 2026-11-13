import { arabic, cvPeriod, cvPreferences } from '@/lib/cvText';

const Block = ({ title, children }) => (
  <section>
    <h2 className="mb-4 flex items-center gap-3 font-heading text-lg">{title}<span className="h-px flex-1 bg-primary/50" /></h2>
    {children}
  </section>
);

// A short opening line built from the profile, in English, Arabic or both.
function summaries(p, months, countries, format) {
  const roles = p.preferred_positions || [];
  const en = `${[p.nationality, roles.join(', ') || 'Domestic worker'].filter(Boolean).join(' ')}${months ? ` with ${cvPeriod(months)} of work experience${countries.length ? ` in ${countries.join(', ')}` : ''}` : ''}.`;
  const ar = `${roles.map(arabic).join('، ') || 'عمالة منزلية'}${p.nationality ? ` (${p.nationality})` : ''}${months ? `، خبرة عمل ${cvPeriod(months, true)}${countries.length ? ` في ${countries.join('، ')}` : ''}` : ''}.`;
  return format === 'en' ? [['ltr', en]] : format === 'ar' ? [['rtl', ar]] : [['ltr', en], ['rtl', ar]];
}

export default function CvMain({ passport: p, L, format }) {
  const jobs = p.work_experience || [];
  const months = jobs.reduce((sum, j) => sum + (Number(j.months) || 0), 0);
  const countries = [...new Set(jobs.map((j) => j.country).filter(Boolean))];
  const prefs = cvPreferences(p, L);
  const schools = [{ school: p.school, course: p.course, level: p.education_level }, ...(p.education || [])].filter((e) => e.school || e.course || e.level);

  return (
    <div className="space-y-8 p-7 sm:p-10">
      <Block title={L('Profile')}>
        {summaries(p, months, countries, format).map(([dir, text]) => <p key={dir} dir={dir} className="text-[13px] leading-relaxed text-neutral-700">{text}</p>)}
        {p.other_skills && <p className="mt-2 text-[13px] leading-relaxed text-neutral-700">{L('Other skills')}: {p.other_skills}</p>}
      </Block>
      {jobs.length > 0 && (
        <Block title={L('Work experience')}>
          <ol className="space-y-5 border-s border-primary/50 ps-5">
            {jobs.map((j, i) => (
              <li key={i} className="relative break-inside-avoid">
                <span className="absolute -start-[25px] top-1.5 h-2 w-2 rounded-full bg-primary [-webkit-print-color-adjust:exact] [print-color-adjust:exact]" />
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="text-sm font-semibold">{j.position ? L(j.position) : L('Position not stated')}</h3>
                  <span className="text-[12px] text-neutral-500">{cvPeriod(j.months, format === 'ar')}</span>
                </div>
                <p className="text-[12px] text-neutral-600">{[j.employer, j.country].filter(Boolean).join(' · ')}</p>
                {j.main_duties && <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-neutral-700">{j.main_duties}</p>}
              </li>
            ))}
          </ol>
        </Block>
      )}
      {schools.length > 0 && (
        <Block title={L('Education')}>
          <ul className="space-y-3">
            {schools.map((e, i) => (
              <li key={i} className="break-inside-avoid text-[13px]">
                <p className="font-semibold">{e.course || (e.level && L(e.level)) || e.school}</p>
                <p className="text-neutral-600">{[e.course || e.level ? e.school : '', e.course && e.level && L(e.level), e.year_completed].filter(Boolean).join(' · ')}</p>
              </li>
            ))}
          </ul>
        </Block>
      )}
      {p.certifications && (
        <Block title={L('Certifications')}><p className="whitespace-pre-line text-[13px] leading-relaxed text-neutral-700">{p.certifications}</p></Block>
      )}
      {prefs.length > 0 && (
        <Block title={L('Work preferences')}>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-3 break-inside-avoid">
            {prefs.map(([label, value]) => (
              <div key={label} className={label === 'Other preferences' ? 'col-span-2' : ''}>
                <dt className="text-[9px] uppercase tracking-[0.18em] text-neutral-500">{L(label)}</dt>
                <dd className="mt-0.5 whitespace-pre-line text-[13px] text-neutral-800">{value}</dd>
              </div>
            ))}
          </dl>
        </Block>
      )}
    </div>
  );
}