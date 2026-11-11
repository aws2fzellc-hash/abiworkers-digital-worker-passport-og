import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function ReserveForm({ onReserve, onCancel }) {
  const [reason, setReason] = useState('');
  return (
    <form className="mt-2" onSubmit={(e) => { e.preventDefault(); onReserve(reason.trim()); }}>
      <label className="block text-xs text-muted-foreground">
        Reason for reservation (required)
        <Input autoFocus className="mt-1 h-10 bg-card" placeholder="Why is this worker on hold?" value={reason} onChange={(e) => setReason(e.target.value)} />
      </label>
      <div className="mt-2 flex gap-2">
        <Button type="submit" size="sm" className="rounded-full" disabled={!reason.trim()}>Reserve</Button>
        <Button type="button" size="sm" variant="ghost" className="rounded-full" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}