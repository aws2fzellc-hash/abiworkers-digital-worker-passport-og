import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Printer } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import Loader from '@/components/Loader';
import OfferLetter from '@/components/docs/OfferLetter';
import { Download, Loader2 } from 'lucide-react';

export default function OfferLetterPage() {
  const { candidateId } = useParams();
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);

  const query = useQuery({
    queryKey: ['offerLetter', candidateId],
    enabled: !!candidateId,
    queryFn: async () => {
      const candidate = await base44.entities.JobCandidate.get(candidateId);
      const [job, passport] = await Promise.all([
        base44.entities.JobOrder.get(candidate.job_order_id),
        base44.entities.WorkerPassport.get(candidate.worker_id),
      ]);
      return { candidate, job, passport };
    },
  });

  const download = async () => {
    if (!ref.current) return;
    setBusy(true);
    try {
      const canvas = await html2canvas(ref.current, { scale: 2, backgroundColor: '#ffffff', windowWidth: 794 });
      const pageW = 210;
      const pageH = 297;
      const height = (canvas.height * pageW) / canvas.width;
      const image = canvas.toDataURL('image/jpeg', 0.92);
      const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
      for (let y = 0; y < height - 1; y += pageH) {
        if (y) pdf.addPage();
        pdf.addImage(image, 'JPEG', 0, -y, pageW, height);
      }
      const uid = query.data?.passport?.worker_uid || 'worker';
      pdf.save(`Abiworkers-Offer-${uid}.pdf`);
    } finally {
      setBusy(false);
    }
  };

  if (query.isLoading) return <Loader />;
  if (query.isError || !query.data) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-muted-foreground">Offer letter not found.</p>
        <Link to="/console/jobs" className="mt-4 inline-block text-sm text-primary">Back to job orders</Link>
      </div>
    );
  }

  const { candidate, job, passport } = query.data;
  const salary = candidate.offer_salary || job.salary_offered;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link to={`/console/jobs/${job.id}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back to job order
        </Link>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="rounded-full" disabled={busy} onClick={download}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            {busy ? 'Preparing PDF…' : 'Download PDF'}
          </Button>
          <Button className="rounded-full" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print or save as PDF
          </Button>
        </div>
      </div>
      <div ref={ref}>
        <OfferLetter
          workerName={passport.full_name || candidate.worker_name}
          workerUid={passport.worker_uid || candidate.worker_uid}
          nationality={passport.nationality}
          jobTitle={job.title}
          agencyName={job.agency_name}
          position={job.position}
          salary={salary}
          offerDate={candidate.offer_date}
          offerNotes={candidate.offer_notes}
          livingArrangement={job.living_arrangement}
          locationType={job.location_type}
        />
      </div>
    </div>
  );
}
