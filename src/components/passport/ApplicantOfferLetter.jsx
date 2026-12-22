import { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Download, Loader2, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import OfferLetter from '@/components/docs/OfferLetter';

export default function ApplicantOfferLetter({ offer, workerName, workerUid, nationality }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);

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
      pdf.save(`Abiworkers-Offer-${workerUid || 'offer'}.pdf`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-4 space-y-3">
      <div className="flex flex-wrap gap-2 print:hidden">
        <Button variant="outline" size="sm" className="rounded-full" disabled={busy} onClick={download}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Download offer PDF
        </Button>
        <Button variant="ghost" size="sm" className="rounded-full" onClick={() => window.print()}>
          <Printer className="h-4 w-4" /> Print
        </Button>
      </div>
      <div ref={ref}>
        <OfferLetter
          workerName={workerName}
          workerUid={workerUid}
          nationality={nationality}
          jobTitle={offer.job_title}
          agencyName={offer.agency_name}
          position={offer.position}
          salary={offer.offer_salary || offer.salary_offered}
          offerDate={offer.offer_date}
          offerNotes={offer.offer_notes}
          livingArrangement={offer.living_arrangement}
          locationType={offer.location_type}
        />
      </div>
    </div>
  );
}
