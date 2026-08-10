'use client';

import { FileDown } from 'lucide-react';

interface EbrochureDownloadProps {
  title: string;
}

export default function EbrochureDownload({ title }: EbrochureDownloadProps) {
  const handleDownload = () => {
    // Simulasi penanganan download PDF E-Brochure
    alert(`Mengunduh E-Brochure PDF untuk paket: ${title}`);
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      className="w-full border border-gray-300 hover:border-primary text-secondary font-bold py-3 rounded-md text-sm transition-all flex items-center justify-center gap-2 focus:ring-2 focus:ring-primary"
    >
      <FileDown className="h-4 w-4 text-primary" /> Download E-Brochure (PDF)
    </button>
  );
}
