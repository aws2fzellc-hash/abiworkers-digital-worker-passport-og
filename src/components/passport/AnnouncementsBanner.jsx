import { useQuery } from '@tanstack/react-query';
import { Megaphone } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function AnnouncementsBanner() {
  const list = useQuery({
    queryKey: ['announcements', 'applicants'],
    queryFn: async () => {
      const res = await base44.entities.Announcement.filter(
        { active: true, audience: { $in: ['Applicants', 'All'] } },
        { sort: '-created_date', limit: 10 },
      );
      const items = res.items || res || [];
      return items.sort((a, b) => Number(b.pinned) - Number(a.pinned));
    },
  });

  const items = list.data || [];
  if (!items.length) return null;

  return (
    <section className="space-y-3">
      {items.map((a) => (
        <div key={a.id} className="flex gap-4 rounded-3xl border border-primary/30 bg-primary/5 p-5">
          <Megaphone className="h-5 w-5 shrink-0 text-primary" />
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Announcement{a.pinned ? ' · Pinned' : ''}</p>
            <p className="mt-1 font-heading text-lg">{a.title}</p>
            <p className="mt-2 whitespace-pre-line text-sm">{a.body}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
