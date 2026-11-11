import { Input } from '@/components/ui/input';

export default function ReservationReason({ candidate, onChange }) {
  const current = candidate.reserved_reason || '';
  return (
    <label className="mt-2 block text-xs text-muted-foreground">
      Reason for reservation (required)
      <Input
        className="mt-1 h-10 bg-card"
        placeholder="Why is this worker on hold?"
        defaultValue={current}
        onBlur={(e) => {
          const value = e.target.value.trim();
          if (!value) e.target.value = current;
          else if (value !== current) onChange(value);
        }}
      />
    </label>
  );
}