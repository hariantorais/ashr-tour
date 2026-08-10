import { ArrowRight, Award, Clock, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="flex flex-col gap-16 pb-16">
      {/* Hero Section */}
      <section className="relative bg-secondary text-white py-24 md:py-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl space-y-6">
            <span className="inline-block bg-primary/20 text-primary border border-primary/30 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
              Izin Resmi PPIU Kemenag RI No. 123/2026
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
              Ibadah Umroh Nyaman, Amanah, &{' '}
              <span className="text-primary">Sesuai Sunnah</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-300 leading-relaxed">
              Daftar perjalanan ibadah Umroh dan Haji Plus bersama Ashr Tour.
              Pembayaran transparan, ketersediaan kuota real-time, dan
              pendampingan penuh.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link
                href="/daftar"
                className="bg-primary hover:bg-primary-hover text-secondary font-bold px-8 py-3.5 rounded-md text-base transition-all flex items-center justify-center gap-2 focus:ring-2 focus:ring-primary"
              >
                Daftar Online <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/paket"
                className="border border-gray-600 hover:border-primary text-white font-semibold px-8 py-3.5 rounded-md text-base transition-all text-center focus:ring-2 focus:ring-primary"
              >
                Lihat Paket Umroh
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 bg-offwhite rounded-xl border border-gray-100 flex gap-4 items-start">
            <ShieldCheck className="h-10 w-10 text-primary flex-shrink-0" />
            <div>
              <h3 className="font-bold text-lg text-secondary">
                Terjamin & Legal
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Berizin resmi PPIU dengan kepastian jadwal keberangkatan dan
                maskapai ternama.
              </p>
            </div>
          </div>
          <div className="p-6 bg-offwhite rounded-xl border border-gray-100 flex gap-4 items-start">
            <Clock className="h-10 w-10 text-primary flex-shrink-0" />
            <div>
              <h3 className="font-bold text-lg text-secondary">
                Kuota Real-time
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Transparansi ketersediaan kursi langsung terintegrasi dengan
                sistem pendaftaran.
              </p>
            </div>
          </div>
          <div className="p-6 bg-offwhite rounded-xl border border-gray-100 flex gap-4 items-start">
            <Award className="h-10 w-10 text-primary flex-shrink-0" />
            <div>
              <h3 className="font-bold text-lg text-secondary">
                Layanan Bintang 5
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Akomodasi hotel dekat masjid dan bimbingan ibadah oleh ustaz
                berpengalaman.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
