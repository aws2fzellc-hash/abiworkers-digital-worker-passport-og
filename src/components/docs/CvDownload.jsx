import { useState } from 'react';
import { useIsFetching } from '@tanstack/react-query';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/i18n';

const PAGE_W = 210;
const PAGE_H = 297;

// Saves the CV on screen as an A4 PDF file, laid out the same on a phone as on a computer.
export default function CvDownload({ target, name }) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const photoLoading = useIsFetching({ queryKey: ['cvPhoto'] }) > 0;

  const download = async () => {
    setBusy(true);
    try {
      const canvas = await html2canvas(target.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        windowWidth: 1024,
        onclone: (doc, el) => {
          el.style.width = '794px';
          el.firstElementChild.style.border = '0';
          el.firstElementChild.style.borderRadius = '0';
        },
      });
      const height = (canvas.height * PAGE_W) / canvas.width;
      const image = canvas.toDataURL('image/jpeg', 0.92);
      const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
      for (let y = 0; y < height - 1; y += PAGE_H) {
        if (y) pdf.addPage();
        pdf.addImage(image, 'JPEG', 0, -y, PAGE_W, height);
      }
      pdf.save(name);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button variant="outline" className="rounded-full" disabled={busy || photoLoading} onClick={download}>
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
      {t(busy ? 'Preparing PDF…' : 'Download PDF')}
    </Button>
  );
}