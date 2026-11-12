import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Loader from '@/components/Loader';
import useMe from '@/hooks/useMe';

export default function Team() {
  const qc = useQueryClient();
  const { data: me } = useMe();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const { data: staff, isLoading } = useQuery({ queryKey: ['staff'], queryFn: async () => (await base44.entities.User.list()).filter((u) => u.role === 'admin') });

  const invite = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      await base44.users.inviteUser(email, 'admin');
      setMessage(`Invitation sent to ${email}. They start as a Recruiter once they join.`);
      setEmail('');
    } catch (err) {
      setMessage(err.message || 'Could not send the invitation.');
    } finally {
      setBusy(false);
    }
  };
  const setType = async (id, staff_type) => {
    await base44.entities.User.update(id, { staff_type });
    qc.invalidateQueries({ queryKey: ['staff'] });
  };

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.3em] text-accent">Permissions</p>
      <h1 className="mt-3 font-heading text-4xl font-light sm:text-5xl">Team</h1>
      <p className="mt-3 max-w-xl text-sm text-muted-foreground">Recruiters review, edit and verify profiles and generate CVs. Admins also approve profiles, authorize sharing, and manage agencies, reports and this team.</p>
      <form onSubmit={invite} className="mt-8 flex flex-col gap-3 rounded-3xl border border-border bg-card p-6 sm:flex-row">
        <Input type="email" required placeholder="Staff email address" className="h-12 flex-1 text-base" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" disabled={busy} className="h-12 rounded-full px-8">Invite staff member</Button>
      </form>
      {message && <p className="mt-3 text-sm text-muted-foreground">{message}</p>}
      {isLoading ? <Loader /> : (
        <div className="mt-6 space-y-3">
          {staff.map((u) => (
            <div key={u.id} className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5">
              <div className="min-w-0">
                <p className="truncate font-medium">{u.full_name || u.email}</p>
                <p className="truncate text-sm text-muted-foreground">{[u.hr_code, u.email].filter(Boolean).join(' · ')}</p>
              </div>
              <Select value={u.staff_type === 'admin' ? 'admin' : 'recruiter'} disabled={u.id === me?.id} onValueChange={(v) => setType(u.id, v)}>
                <SelectTrigger className="h-11 w-36"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="recruiter">Recruiter</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}