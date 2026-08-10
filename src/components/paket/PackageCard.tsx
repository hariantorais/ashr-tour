import { Calendar, Clock, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

interface PackageCardProps {
  id: string;
  title: string;
  slug: string;
  category: string;
  duration_days: number;
  base_price: number;
  departure_date: string;
  remaining_quota: number;
  image_url?: string;
}

export default function PackageCard({
  title,
  slug,
  category,
  duration_days,
  base_price,
  departure_date,
  remaining_quota,
  // Single locked high-resolution Umrah placeholder image
  image_url = 'https://images.unsplash.com/photo-1564769625905-50e93615e769?q=80&w=800',
}: PackageCardProps) {
  const formattedPrice = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(base_price);

  return (
    <div className="group bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        {/* Cover Image Container */}
        <div className="relative h-48 w-full overflow-hidden bg-gray-100">
          <Image
            src={image_url}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-3 left-3 right-3 flex justify-between items-center gap-2">
            <span className="bg-primary/90 backdrop-blur-xs text-secondary text-xs font-bold px-3 py-1 rounded-full shadow-xs">
              {category}
            </span>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full shadow-xs ${
                remaining_quota > 5
                  ? 'bg-green-600 text-white'
                  : 'bg-red-600 text-white'
              }`}
            >
              Sisa Kuota: {remaining_quota}
            </span>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-5 space-y-3">
          <h3 className="text-lg font-bold text-secondary group-hover:text-primary transition-colors line-clamp-2">
            <Link href={`/paket/${slug}`}>{title}</Link>
          </h3>

          <div className="space-y-2 text-xs text-gray-600 border-t border-b border-gray-100 py-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <span>
                Durasi: <strong>{duration_days} Hari</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              <span>
                Keberangkatan: <strong>{departure_date}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span>Hotel Bintang 4/5 &amp; Maskapai Direct</span>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing & CTA Footer */}
      <div className="p-5 bg-offwhite border-t border-gray-100 flex items-center justify-between">
        <div>
          <span className="text-[10px] text-gray-500 uppercase tracking-wider block">
            Mulai Dari
          </span>
          <span className="text-base font-extrabold text-secondary">
            {formattedPrice}
          </span>
        </div>
        <Link
          href={`/paket/${slug}`}
          className="bg-primary hover:bg-primary-hover text-secondary font-bold px-4 py-2 rounded-md text-xs transition-all focus:ring-2 focus:ring-primary"
        >
          Detail Paket
        </Link>
      </div>
    </div>
  );
}
