import { Hotel, Plane, Users } from 'lucide-react';
import { notFound } from 'next/navigation';

export default async function DetailKeberangkatanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!id) notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2">
        <span className="text-xs font-bold text-primary uppercase tracking-wider">
          Detail Keberangkatan &amp; Manifest
        </span>
        <h1 className="text-3xl font-extrabold text-secondary">
          Jadwal Keberangkatan #{id.substring(0, 8)}
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-offwhite border border-gray-200 rounded-xl space-y-3">
          <Plane className="h-8 w-8 text-primary" />
          <h3 className="font-bold text-secondary">Detail Penerbangan</h3>
          <p className="text-sm text-gray-600">
            Saudia Airlines (SV-819) - CGK to JED
          </p>
        </div>

        <div className="p-6 bg-offwhite border border-gray-200 rounded-xl space-y-3">
          <Hotel className="h-8 w-8 text-primary" />
          <h3 className="font-bold text-secondary">Akomodasi Hotel</h3>
          <p className="text-sm text-gray-600">
            Pullman Zamzam Makkah &amp; Anwar Al Madinah
          </p>
        </div>

        <div className="p-6 bg-offwhite border border-gray-200 rounded-xl space-y-3">
          <Users className="h-8 w-8 text-primary" />
          <h3 className="font-bold text-secondary">
            Alokasi Grup &amp; Pembimbing
          </h3>
          <p className="text-sm text-gray-600">
            Grup Rahmat 01 (Muthawwif: Ust. Ahmad)
          </p>
        </div>
      </div>
    </div>
  );
}
