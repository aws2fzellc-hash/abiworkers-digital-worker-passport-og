const period = (months) => {
  const m = Number(months) || 0;
  const y = Math.floor(m / 12);
  return [y && `${y} yr${y > 1 ? 's' : ''}`, m % 12 && `${m % 12} mo${m % 12 > 1 ? 's' : ''}`].filter(Boolean).join(' ');
};

const Block = ({ title, children }) => (
  <section>
    <h2 className="mb-4 flex items-center gap-3 font-heading text-lg">{title}<span className="h-px flex-1 bg-primary/50" /></h2>
    {children}
  </section>
);

export default function CvMain({ passport: p }) {
  const jobs = p.work_experience || [];
  const total = period(jobs.reduce((sum, j) => sum + (Number(j.months) || 0), 0));
  const countries = [...new Set(jobs.map((j) => j.country).filter(Boolean))];
  const role = (p.preferred_positions || []).join(', ');
  const summary = [
    [p.nationality, role || 'domestic worker'].filter(Boolean).join(' '),
    total && `with ${total} of work experience${countries.length ? ` in ${countries.join(', ')}` : ''}`,
  ].filter(Boolean).join(' ');
  const schools = [{ school: p.school, course: p.course, level: p.education_level }, ...(p.education || [])].filter((e) => e.school || e.course || e.level);

  return (
    <div className="space-y-8 p-7 sm:p-10">
      <Block title="Profile">
        <p className="text-[13px] leading-relaxed text-neutral-700">{summary}.{p.other_skills ? ` Other skills: ${p.other_skills}` : ''}</p>
      </Block>
      {jobs.length > 0 && (
        <Block title="Work experience">
          <ol className="space-y-5 border-l border-primary/50 pl-5">
            {jobs.map((j, i) => (
              <li key={i} className="relative break-inside-avoid">
                <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-primary [-webkit-print-color-adjust:exact] [print-color-adjust:exact]" />
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="text-sm font-semibold">{j.position || 'Position not stated'}</h3>
                  <span className="text-[12px] text-neutral-500">{period(j.months)}</span>
                </div>
                <p className="text-[12px] text-neutral-600">{[j.employer, j.country].filter(Boolean).join(' · ')}</p>
                {j.main_duties && <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-neutral-700">{j.main_duties}</p>}
              </li>
            ))}
          </ol>
        </Block>
      )}
      {schools.length > 0 && (
        <Block title="Education">
          <ul className="space-y-3">
            {schools.map((e, i) => (
              <li key={i} className="break-inside-avoid text-[13px]">
                <p className="font-semibold">{e.course || e.level || e.school}</p>
                <p className="text-neutral-600">{[e.course || e.level ? e.school : '', e.course && e.level, e.year_completed].filter(Boolean).join(' · ')}</p>
              </li>
            ))}
          </ul>
        </Block>
      )}
      {p.certifications && (
        <Block title="Certifications"><p className="whitespace-pre-line text-[13px] leading-relaxed text-neutral-700">{p.certifications}</p></Block>
      )}
    </div>
  );
}