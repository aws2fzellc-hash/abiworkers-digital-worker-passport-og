import { useState } from 'react';
import { Mail, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function BulkDocumentReminders() {
  const [mode, setMode] = useState('incomplete');
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState('');

  const run = async () => {
    setSummary('');
    setBusy(true);
    try {
      const res = await base44.functions.invoke('sendDocumentReminders', {
        mode,
        limit: 30,
        expiry_days: 60,
      });
      const data = res.data || {};
      setSummary(`Scanned ${data.scanned ?? 0} · Sent ${data.sent ?? 0} reminder(s).`);
    } catch (e) {
      setSummary(e.message || 'Batch failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:flex sm:items-end sm:justify-between sm:gap-4">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">Document reminders</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Email applicants about missing profile items or documents expiring within 60 days (up to 30 per run).
        </p>
        <div className="mt-3 w-full sm:max-w-xs">
          <Select value={mode} onValueChange={setMode}>
            <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="incomplete">Incomplete profiles</SelectItem>
              <SelectItem value="expiring">Expiring documents</SelectItem>
              <SelectItem value="both">Incomplete + expiring</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {summary && <p className="mt-2 text-xs text-muted-foreground">{summary}</p>}
      </div>
      <Button className="mt-3 rounded-full sm:mt-0" disabled={busy} onClick={run}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
        {busy ? 'Sending…' : 'Run batch reminders'}
      </Button>
    </div>
  );
}
