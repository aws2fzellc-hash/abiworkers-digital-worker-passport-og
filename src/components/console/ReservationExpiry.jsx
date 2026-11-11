import { format } from 'date-fns';
import { Input } from '@/components/ui/input';

export default function ReservationExpiry({ candidate, onChange }) {
  const expired = !candidate.reserved_until || candidate.reserved_until < format(new Date(), 'yyyy-MM-dd');
  return (
    <label className="mt-2 block text-xs text-muted-foreground">
      {expired ? <span className="font-medium text-destructive">Reservation expired. Set a new date to hold again.</span> : 'Reserved until'}
      <Input type="date" className="mt-1 h-10 bg-card" value={candidate.reserved_until || ''} onChange={(e) => e.target.value && onChange(e.target.value)} />
    </label>
  );
}