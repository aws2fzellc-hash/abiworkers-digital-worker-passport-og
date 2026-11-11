import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Loader from '@/components/Loader';
import AgencyMetrics from '@/components/console/AgencyMetrics';
import useAgencyMetrics from '@/hooks/useAgencyMetrics';

const A = base44.entities.Agency;
const FIELDS = [['name', 'Agency name'], ['location', 'Location'], ['contact_person', 'Contact person'], ['phone', 'Phone'], ['email', 'Email']];

export default function Agencies() {
  const qc = useQueryClient();
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const { data, isLoading } = useQuery({ queryKey: ['agencies'], queryFn: async () => (await A.filter({}, { sort: '-created_date', limit: 100 })).items });
  const metrics = useAgencyMetrics();
  const refresh = () => qc.invalidateQueries({ queryKey: ['agencies'] });

  const add = async (e) => {
    e.preventDefault();
    setSaving(true);
    try { await A.create(form); setForm({}); refresh(); } finally { setSaving(false); }
  };
  const remove = async (id) => { await A.delete(id); refresh(); };

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Partners</p>
      <h1 className="mt-3 font-heading text-4xl font-light sm:text-5xl">Partner Agencies</h1>
      <form onSubmit={add} className="mt-8 grid gap-3 rounded-3xl border border-border bg-card p-6 sm:grid-cols-2 lg:grid-cols-3">
        {FIELDS.map(([key, label]) => (
          <Input key={key} required={key === 'name'} placeholder={label} className="h-12 text-base" value={form[key] || ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
        ))}
        <Button type="submit" disabled={saving} className="h-12 rounded-full">Add agency</Button>
      </form>
      {isLoading ? <Loader /> : (
        <div className="mt-6 space-y-3">
          {data.map((a) => (
            <div key={a.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-heading text-lg">{a.name}</p>
                  <p className="truncate text-sm text-muted-foreground">{[a.location, a.contact_person, a.phone, a.email].filter(Boolean).join(' · ') || 'No details'}</p>
                </div>
                <button aria-label="Delete agency" onClick={() => remove(a.id)} className="text-muted-foreground transition-colors hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
              </div>
              <AgencyMetrics agency={a} metrics={metrics.data} />
            </div>
          ))}
          {data.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">No agencies yet.</p>}
        </div>
      )}
    </div>
  );
}