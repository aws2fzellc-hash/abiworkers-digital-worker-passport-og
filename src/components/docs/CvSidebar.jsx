import PrivateImage from '@/components/passport/PrivateImage';
import { SKILLS, ageFrom, formatDate } from '@/lib/passportSchema';
import { arabic } from '@/lib/cvText';

const Block = ({ title, children }) => (
  <div className="break-inside-avoid">
    <h3 className="mb-3 border-b border-primary/60 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.25em] text-primary">{title}</h3>
    {children}
  </div>
);

export default function CvSidebar({ passport: p, L, format }) {
  const details = [
    ['Nationality', p.nationality],
    ['Date of birth', formatDate(p.date_of_birth)],
    ['Age', ageFrom(p.date_of_birth)],
    ['Marital status', p.marital_status && L(p.marital_status)],
    ['Children', Number(p.number_of_children) > 0 && p.number_of_children],
    ['Religion', p.religion],
    ['Height', p.height_cm && `${p.height_cm} cm`],
    ['Weight', p.weight_kg && `${p.weight_kg} kg`],
  ].filter(([, v]) => v);
  const languages = [['English', p.english_level], ['Arabic', p.arabic_level]].filter(([, v]) => v);
  const skills = SKILLS.filter((s) => p.skills?.[s] > 0).sort((a, b) => p.skills[b] - p.skills[a]);
  const levels = ['Basic', 'Intermediate', 'Expert'].map(format === 'ar' ? arabic : (s) => s);

  return (
    <aside className="space-y-7 bg-secondary p-7 text-secondary-foreground [-webkit-print-color-adjust:exact] [print-color-adjust:exact]">
      {p.profile_picture && <PrivateImage uri={p.profile_picture} alt="Profile" className="mx-auto h-44 w-36 rounded-2xl border-2 border-primary" />}
      {details.length > 0 && (
        <Block title={L('Personal details')}>
          <dl className="space-y-2.5">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt className="text-[9px] uppercase tracking-[0.18em] text-secondary-foreground/60">{L(label)}</dt>
                <dd className="text-[13px]">{value}</dd>
              </div>
            ))}
          </dl>
        </Block>
      )}
      {languages.length > 0 && (
        <Block title={L('Languages')}>
          {languages.map(([name, level]) => <p key={name} className="flex justify-between gap-3 text-[13px]"><span>{L(name)}</span><span className="text-secondary-foreground/70">{L(level)}</span></p>)}
        </Block>
      )}
      {skills.length > 0 && (
        <Block title={L('Skills')}>
          <ul className="space-y-2">
            {skills.map((s) => (
              <li key={s} className="flex items-center justify-between gap-3 text-[13px]">
                <span>{L(s)}</span>
                <span className="flex shrink-0 gap-1">
                  {[1, 2, 3].map((n) => <span key={n} className={`h-1.5 w-4 rounded-full ${n <= p.skills[s] ? 'bg-primary' : 'bg-secondary-foreground/20'}`} />)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[9px] uppercase tracking-[0.15em] text-secondary-foreground/50">{levels.join(' · ')}</p>
        </Block>
      )}
    </aside>
  );
}