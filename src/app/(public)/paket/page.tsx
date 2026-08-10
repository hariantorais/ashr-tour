import PackageCard from '@/components/paket/PackageCard';
import PackageFilter from '@/components/paket/PackageFilter';
import { generateMetadata } from '@/lib/seo';
import type { Metadata } from 'next';

export const metadata: Metadata = generateMetadata({
  title: 'Katalog Paket Umroh & Haji Plus',
  description:
    'Pilihan paket perjalanan ibadah umroh resmi dengan jadwal pasti dan transparansi kuota real-time.',
});

export const revalidate = 60; // ISR 60 Detik

export default async function CatalogPaketPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string }>;
}) {
  const params = await searchParams;
  const currentCategory = params.category || 'Semua';

  // Master Data Paket
  const packagesData = [
    {
      id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      title: 'Umroh Reguler Hemat 9 Hari',
      slug: 'umroh-reguler-hemat-9-hari',
      category: 'Reguler',
      duration_days: 9,
      base_price: 28500000,
      departure_date: '15 Oktober 2026',
      remaining_quota: 40,
    },
    {
      id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22',
      title: 'Umroh VIP Bintang 5 Taif 12 Hari',
      slug: 'umroh-vip-bintang-5-taif',
      category: 'VIP',
      duration_days: 12,
      base_price: 38000000,
      departure_date: '01 November 2026',
      remaining_quota: 28,
    },
    {
      id: 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33',
      title: 'Umroh Plus Turki 14 Hari',
      slug: 'umroh-plus-turki-14-hari',
      category: 'Plus Turki',
      duration_days: 14,
      base_price: 45000000,
      departure_date: '20 Desember 2026',
      remaining_quota: 3,
    },
  ];

  const filteredPackages =
    currentCategory === 'Semua'
      ? packagesData
      : packagesData.filter((p) => p.category === currentCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-extrabold text-secondary">
          Katalog Paket Umroh
        </h1>
        <p className="text-gray-600">
          Pilihan perjalanan ibadah Umroh dengan jadwal pasti dan ketersediaan
          kuota real-time.
        </p>
      </div>

      {/* Task 4.3: Package Filter Component */}
      <PackageFilter />

      {/* Task 4.2: Package Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {filteredPackages.map((pkg) => (
          <PackageCard key={pkg.id} {...pkg} />
        ))}
      </div>
    </div>
  );
}
