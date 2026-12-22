import { useState } from 'react';
import { Mail, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';

export default function DocumentReminderButton({ workerId, variant = 'outline', className = '' }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const send = async () => {
    setMessage('');
    setBusy(true);
    try {
      const res = await base44.functions.invoke('sendDocumentReminders', { worker_id: workerId, force: true });
      const row = res.data?.results?.[0];
      if (row?.skipped === 'no email') setMessage('No email on this profile — reminder not sent.');
      else if (row?.sent) setMessage('Document reminder email sent.');
      else if (row?.skipped) setMessage(`Skipped: ${row.skipped}`);
      else setMessage(res.data?.error || 'Reminder processed.');
    } catch (e) {
      setMessage(e.message || 'Failed to send reminder');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={className}>
      <Button type="button" variant={variant} className="rounded-full" disabled={busy || !workerId} onClick={send}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
        {busy ? 'Sending…' : 'Send document reminder'}
      </Button>
      {message && <p className="mt-2 text-xs text-muted-foreground">{message}</p>}
    </div>
  );
}
