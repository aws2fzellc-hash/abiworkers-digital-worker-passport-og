import { SKILL_LEVELS } from '@/lib/passportSchema';

export default function SkillRatingRow({ skill, self, value, onChange }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
      <div>
        <p className="text-sm font-medium">{skill}</p>
        <p className="text-xs text-muted-foreground">Applicant says: {SKILL_LEVELS[self] || SKILL_LEVELS[0]}</p>
      </div>
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((n) => (
          <button key={n} type="button" aria-label={`${skill}: ${SKILL_LEVELS[n]}`} onClick={() => onChange(n)}
            className={`h-9 w-9 rounded-full text-sm transition-colors ${value === n ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}