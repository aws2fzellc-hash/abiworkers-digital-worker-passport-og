import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Loader from '@/components/Loader';

const A = base44.entities.Announcement;

export default function Announcements() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ audience: 'Applicants', active: true, pinned: false });
  const [busy, setBusy] = useState(false);
  const list = useQuery({
    queryKey: ['announcements'],
    queryFn: async () => (await A.filter({}, { sort: '-created_date', limit: 50 })).items,
  });

  const save = async (e) => {
    e.preventDefault();
    if (!form.title?.trim() || !form.body?.trim()) return;
    setBusy(true);
    try {
      await A.create({
        title: form.title.trim(),
        body: form.body.trim(),
        audience: form.audience || 'Applicants',
        active: true,
        pinned: !!form.pinned,
      });
      setForm({ audience: 'Applicants', active: true, pinned: false, title: '', body: '' });
      qc.invalidateQueries({ queryKey: ['announcements'] });
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (row, patch) => {
    await A.update(row.id, patch);
    qc.invalidateQueries({ queryKey: ['announcements'] });
  };

  const remove = async (id) => {
    await A.delete(id);
    qc.invalidateQueries({ queryKey: ['announcements'] });
  };

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Communication</p>
      <h1 className="mt-3 font-heading text-4xl font-light sm:text-5xl">Announcements</h1>
      <p className="mt-3 max-w-xl text-sm text-muted-foreground">Post messages for applicants or staff. Active applicant announcements show on their home page.</p>

      <form onSubmit={save} className="mt-8 space-y-3 rounded-3xl border border-border bg-card p-6">
        <Input className="h-12" placeholder="Title" value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
        <textarea
          className="min-h-[100px] w-full rounded-xl border border-input bg-background px-3 py-3 text-sm"
          placeholder="Message body"
          value={form.body || ''}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
          required
        />
        <div className="flex flex-wrap gap-3">
          <div className="w-48">
            <Select value={form.audience || 'Applicants'} onValueChange={(v) => setForm({ ...form, audience: v })}>
              <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Applicants">Applicants</SelectItem>
                <SelectItem value="Staff">Staff</SelectItem>
                <SelectItem value="All">All</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!form.pinned} onChange={(e) => setForm({ ...form, pinned: e.target.checked })} />
            Pinned
          </label>
          <Button type="submit" className="rounded-full px-6" disabled={busy}>{busy ? 'Posting…' : 'Post announcement'}</Button>
        </div>
      </form>

      {list.isLoading ? <Loader /> : (
        <div className="mt-6 space-y-3">
          {(list.data || []).map((a) => (
            <div key={a.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <p className="font-heading text-lg">{a.title}</p>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[11px]">{a.audience}</span>
                    {a.pinned && <span className="rounded-full border border-accent px-2 py-0.5 text-[11px]">Pinned</span>}
                    {!a.active && <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[11px] text-destructive">Inactive</span>}
                  </div>
                  <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{a.body}</p>
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={() => toggle(a, { active: !a.active })}>
                    {a.active ? 'Deactivate' : 'Activate'}
                  </Button>
                  <button type="button" aria-label="Delete" onClick={() => remove(a.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          ))}
          {(list.data || []).length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">No announcements yet.</p>}
        </div>
      )}
    </div>
  );
}
