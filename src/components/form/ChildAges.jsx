import { Input } from '@/components/ui/input';

export default function ChildAges({ count, value, onChange }) {
  const n = Math.min(Number(count) || 0, 15);
  const ages = value || [];
  const setAge = (i, age) => {
    const next = Array.from({ length: n }, (_, j) => ages[j] || '');
    next[i] = age;
    onChange(next);
  };
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
      {Array.from({ length: n }, (_, i) => (
        <Input key={i} inputMode="numeric" placeholder={`Child ${i + 1}`} className="h-12 bg-card text-base" value={ages[i] || ''} onChange={(e) => setAge(i, e.target.value)} />
      ))}
    </div>
  );
}