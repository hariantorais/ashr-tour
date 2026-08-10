import EbrochureDownload from '@/components/paket/EbrochureDownload';
import ItineraryList from '@/components/paket/ItineraryList';
import QuotaCounter from '@/components/paket/QuotaCounter';
import { Hotel, Plane } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const revalidate = 60;

export async function generateStaticParams() {
  return [
    { slug: 'umroh-reguler-hemat-9-hari' },
    { slug: 'umroh-vip-bintang-5-taif' },
    { slug: 'umroh-plus-turki-14-hari' },
  ];
}

export default async function DetailPaketPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!slug) notFound();

  const packageData = {
    id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    title: 'Umroh Reguler Hemat 9 Hari',
    category: 'Reguler',
    duration_days: 9,
    base_price: 28500000,
    cover_image:
      'https://images.unsplash.com/photo-1564769625905-50e93615e769?q=80&w=1200',
    description:
      'Paket ibadah umroh hemat dengan akomodasi hotel bintang 4 dekat Masjidil Haram Makkah dan Masjid Nabawi Madinah.',
    hotel_makkah: 'Pullman Zamzam Makkah (★5)',
    hotel_madinah: 'Anwar Al Madinah Movenpick (★5)',
    airline: 'Saudia Airlines (Direct Flight CGK-JED)',
    schedule: {
      id: '11111111-1111-1111-1111-111111111111',
      departure_date: '15 Oktober 2026',
      return_date: '24 Oktober 2026',
      quota: 45,
      remaining_quota: 40,
    },
  };

  const itineraryItems = [
    {
      day: 1,
      title: 'Keberangkatan Jakarta - Jeddah',
      description:
        'Berkumpul di Bandara Soekarno-Hatta dan terbang menuju Jeddah.',
    },
    {
      day: 2,
      title: 'Tiba di Makkah & Pelaksanaan Umroh',
      description:
        "Check-in hotel Makkah, mengambil miqat, dan pelaksanaan Tawaf & Sa'i.",
    },
    {
      day: 3,
      title: 'Ibadah Mandiri & Ziarah Kota Makkah',
      description:
        'Memperbanyak ibadah di Masjidil Haram dan ziarah ke Jabal Rahmah & Mina.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* 1. Hero Cover Image Package Header */}
      <div className="relative h-72 md:h-[400px] w-full rounded-2xl overflow-hidden shadow-md bg-gray-100">
        <Image
          src={packageData.cover_image}
          alt={packageData.title}
          fill
          priority
          sizes="(max-width: 1200px) 100vw, 1200px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6 md:p-10">
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <span className="bg-primary text-secondary font-bold text-xs px-3.5 py-1 rounded-full uppercase tracking-wider">
              {packageData.category}
            </span>
            <span className="bg-white/20 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full border border-white/30">
              {packageData.duration_days} Hari Perjalanan
            </span>
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight">
            {packageData.title}
          </h1>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div>
            <h2 className="text-xl font-bold text-secondary mb-2">
              Deskripsi Paket
            </h2>
            <p className="text-gray-600 leading-relaxed">
              {packageData.description}
            </p>
          </div>

          {/* Realtime Quota Counter */}
          <QuotaCounter
            scheduleId={packageData.schedule.id}
            initialQuota={packageData.schedule.quota}
            initialRemaining={packageData.schedule.remaining_quota}
          />

          {/* Hotel & Flight Info Section */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-secondary">
              Akomodasi &amp; Transportasi
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 bg-offwhite rounded-xl border border-gray-200 flex items-start gap-4">
                <Hotel className="h-7 w-7 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-secondary">
                    Hotel Makkah &amp; Madinah
                  </h4>
                  <p className="text-xs text-gray-600 mt-1">
                    {packageData.hotel_makkah}
                  </p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {packageData.hotel_madinah}
                  </p>
                </div>
              </div>

              <div className="p-5 bg-offwhite rounded-xl border border-gray-200 flex items-start gap-4">
                <Plane className="h-7 w-7 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-secondary">
                    Maskapai Penerbangan
                  </h4>
                  <p className="text-xs text-gray-600 mt-1">
                    {packageData.airline}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Dynamic Itinerary */}
          <ItineraryList items={itineraryItems} />
        </div>

        {/* Sidebar Sticky Action Card */}
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-xs space-y-6 sticky top-24">
            <div>
              <span className="text-xs text-gray-500 block">
                Harga Quad (4 Orang)
              </span>
              <p className="text-3xl font-extrabold text-secondary">
                Rp {packageData.base_price.toLocaleString('id-ID')}
              </p>
            </div>

            <div className="space-y-2.5 text-sm text-gray-600 border-t border-b border-gray-100 py-4">
              <div className="flex justify-between">
                <span>Tanggal Keberangkatan:</span>
                <span className="font-semibold text-secondary">
                  {packageData.schedule.departure_date}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Tanggal Kepulangan:</span>
                <span className="font-semibold text-secondary">
                  {packageData.schedule.return_date}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Durasi Ibadah:</span>
                <span className="font-semibold text-secondary">
                  {packageData.duration_days} Hari
                </span>
              </div>
            </div>

            <Link
              href={`/daftar?schedule_id=${packageData.schedule.id}`}
              className="block w-full text-center bg-primary hover:bg-primary-hover text-secondary font-bold py-3.5 rounded-md text-sm transition-all focus:ring-2 focus:ring-primary shadow-xs"
            >
              Daftar Paket Ini Sekarang
            </Link>

            <EbrochureDownload title={packageData.title} />

            <Link
              href={`/keberangkatan/${packageData.schedule.id}`}
              className="block w-full text-center border border-gray-200 hover:border-primary text-secondary font-bold py-2.5 rounded-md text-xs transition-all"
            >
              Lihat Detail Keberangkatan &amp; Manifest
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
