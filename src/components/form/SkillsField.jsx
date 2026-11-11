import { SKILLS, SKILL_LEVELS } from '@/lib/passportSchema';

export default function SkillsField({ value, onChange }) {
  const skills = value || {};
  return (
    <div>
      <p className="mb-4 text-xs text-muted-foreground">{SKILL_LEVELS.map((l, i) => `${i} = ${l}`).join('  ·  ')}</p>
      <div className="divide-y divide-border rounded-2xl border border-border bg-card">
        {SKILLS.map((skill) => {
          const level = skills[skill] ?? 0;
          return (
            <div key={skill} className="flex items-center justify-between gap-3 px-4 py-3">
              <span className="text-sm font-medium">{skill}</span>
              <div className="flex gap-1.5">
                {[0, 1, 2, 3].map((n) => (
                  <button key={n} type="button" aria-label={`${skill}: ${SKILL_LEVELS[n]}`} onClick={() => onChange({ ...skills, [skill]: n })}
                    className={`h-10 w-10 rounded-full text-sm transition-colors ${level === n ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-secondary'}`}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}