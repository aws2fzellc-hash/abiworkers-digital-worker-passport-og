import { format } from 'date-fns';
import DateField from '@/components/form/DateField';

export default function ReservationExpiry({ candidate, onChange }) {
  const expired = !candidate.reserved_until || candidate.reserved_until < format(new Date(), 'yyyy-MM-dd');
  return (
    <label className="mt-2 block text-xs text-muted-foreground">
      {expired ? <span className="font-medium text-destructive">Reservation expired. Set a new date to hold again.</span> : 'Reserved until'}
      <div className="mt-1"><DateField value={candidate.reserved_until} onChange={(v) => v && onChange(v)} /></div>
    </label>
  );
}