import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Loader from '@/components/Loader';
import AgencyMetrics from '@/components/console/AgencyMetrics';
import useAgencyMetrics from '@/hooks/useAgencyMetrics';

const A = base44.entities.Agency;
const TYPES = ['Demand', 'Supply', 'Seller', 'Both'];
const TYPE_HELP = {
  Demand: 'Needs workers — job orders + portal',
  Supply: 'Supplies applicants — referral form',
  Seller: 'Tadbeer / Seller Partner — monitors assigned workers',
  Both: 'Does demand, supply, and/or seller',
};

export default function Agencies() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ agency_type: 'Demand' });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');
  const [linkEmail, setLinkEmail] = useState({});
  const [linkRole, setLinkRole] = useState({});
  const [linkMsg, setLinkMsg] = useState({});
  const [linkBusy, setLinkBusy] = useState({});

  const { data, isLoading } = useQuery({ queryKey: ['agencies'], queryFn: async () => (await A.filter({}, { sort: '-created_date', limit: 100 })).items });
  const metrics = useAgencyMetrics();
  const refresh = () => qc.invalidateQueries({ queryKey: ['agencies'] });

  const add = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await A.create({ ...form, agency_type: form.agency_type || 'Demand' });
      setForm({ agency_type: 'Demand' });
      refresh();
    } finally {
      setSaving(false);
    }
  };
  const remove = async (id) => { await A.delete(id); refresh(); };

  const linkUser = async (agencyId) => {
    const email = (linkEmail[agencyId] || '').trim().toLowerCase();
    const role = linkRole[agencyId] || 'demand';
    if (!email) return;
    setLinkBusy((b) => ({ ...b, [agencyId]: true }));
    setLinkMsg((m) => ({ ...m, [agencyId]: '' }));
    try {
      const users = await base44.entities.User.filter({ email });
      const list = users.items || users || [];
      const u = list.find((x) => (x.email || '').toLowerCase() === email) || list[0];
      if (!u) {
        setLinkMsg((m) => ({ ...m, [agencyId]: 'No user with that email. Ask them to register first.' }));
        return;
      }
      const res = await base44.functions.invoke('agencyPortal', {
        action: 'linkUser',
        user_id: u.id,
        agency_id: agencyId,
        agency_portal_role: role,
      });
      if (res.data?.error) throw new Error(res.data.error);
      setLinkMsg((m) => ({ ...m, [agencyId]: `Linked ${email} as ${role} portal user.` }));
      setLinkEmail((e) => ({ ...e, [agencyId]: '' }));
    } catch (err) {
      setLinkMsg((m) => ({ ...m, [agencyId]: err.message || 'Link failed' }));
    } finally {
      setLinkBusy((b) => ({ ...b, [agencyId]: false }));
    }
  };

  const rows = (data || []).filter((a) => !filter || (a.agency_type || 'Demand') === filter || a.agency_type === 'Both');

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Partners</p>
      <h1 className="mt-3 font-heading text-4xl font-light sm:text-5xl">Partner Agencies</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        <strong>Demand</strong> agencies request workers. <strong>Supply</strong> agencies refer applicants. <strong>Seller</strong> (Tadbeer) monitors assigned workers. Link a registered email and choose the portal role.
      </p>

      <form onSubmit={add} className="mt-8 grid gap-3 rounded-3xl border border-border bg-card p-6 sm:grid-cols-2 lg:grid-cols-3">
        <Input required placeholder="Agency name" className="h-12 text-base" value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Select value={form.agency_type || 'Demand'} onValueChange={(v) => setForm({ ...form, agency_type: v })}>
          <SelectTrigger className="h-12"><SelectValue placeholder="Agency type" /></SelectTrigger>
          <SelectContent>
            {TYPES.map((t) => <SelectItem key={t} value={t}>{t} — {TYPE_HELP[t]}</SelectItem>)}
          </SelectContent>
        </Select>
        <Input placeholder="Location" className="h-12 text-base" value={form.location || ''} onChange={(e) => setForm({ ...form, location: e.target.value })} />
        <Input placeholder="Contact person" className="h-12 text-base" value={form.contact_person || ''} onChange={(e) => setForm({ ...form, contact_person: e.target.value })} />
        <Input placeholder="Phone" className="h-12 text-base" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <Input placeholder="Email" className="h-12 text-base" value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Button type="submit" disabled={saving} className="h-12 rounded-full">Add agency</Button>
      </form>

      <div className="mt-6 flex flex-wrap gap-2">
        {[['','All'], ['Demand','Demand'], ['Supply','Supply'], ['Seller','Seller']].map(([v, label]) => (
          <button key={label} type="button" onClick={() => setFilter(v)} className={`rounded-full px-4 py-2 text-xs ${filter === v ? 'bg-primary text-primary-foreground' : 'border border-border bg-card'}`}>
            {label}
          </button>
        ))}
      </div>

      {isLoading ? <Loader /> : (
        <div className="mt-6 space-y-3">
          {rows.map((a) => (
            <div key={a.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-heading text-lg">{a.name}</p>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px]">{a.agency_type || 'Demand'}</span>
                  </div>
                  <p className="truncate text-sm text-muted-foreground">{[a.location, a.contact_person, a.phone, a.email].filter(Boolean).join(' · ') || 'No details'}</p>
                </div>
                <button aria-label="Delete agency" onClick={() => remove(a.id)} className="text-muted-foreground transition-colors hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
              </div>
              <AgencyMetrics agency={a} metrics={metrics.data} />
              <div className="mt-4 border-t border-border pt-4">
                <p className="text-xs font-medium text-muted-foreground">Link portal user</p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <Input
                    type="email"
                    placeholder="Registered user email"
                    className="h-10 text-sm"
                    value={linkEmail[a.id] || ''}
                    onChange={(e) => setLinkEmail((prev) => ({ ...prev, [a.id]: e.target.value }))}
                  />
                  <Select value={linkRole[a.id] || 'demand'} onValueChange={(v) => setLinkRole((prev) => ({ ...prev, [a.id]: v }))}>
                    <SelectTrigger className="h-10 w-40"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="demand">Demand</SelectItem>
                      <SelectItem value="supply">Supply</SelectItem>
                      <SelectItem value="seller">Seller</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button type="button" className="h-10 rounded-full" disabled={linkBusy[a.id]} onClick={() => linkUser(a.id)}>
                    {linkBusy[a.id] ? 'Linking…' : 'Enable portal'}
                  </Button>
                </div>
                {linkMsg[a.id] && <p className="mt-2 text-xs text-muted-foreground">{linkMsg[a.id]}</p>}
              </div>
            </div>
          ))}
          {rows.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">No agencies yet.</p>}
        </div>
      )}
    </div>
  );
}
