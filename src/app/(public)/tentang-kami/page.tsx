import { generateMetadata, generateOrganizationSchema } from '@/lib/seo';
import {
  Award,
  ExternalLink,
  FileText,
  HeartHandshake,
  ShieldCheck,
} from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = generateMetadata({
  title: 'Tentang Kami - Profil Travel Umroh',
  description:
    'Profil resmi PPIU Ashr Tour, izin Kemenag RI, visi, misi, dan penjaminan kualitas ibadah.',
});

export const revalidate = 3600; // ISR 1 Jam

export default function TentangKamiPage() {
  const orgSchema = generateOrganizationSchema();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
      />

      {/* Header Profile */}
      <section className="text-center space-y-4 max-w-3xl mx-auto">
        <span className="text-primary font-bold tracking-wider uppercase text-sm">
          Penyelenggara Perjalanan Ibadah Umrah (PPIU)
        </span>
        <h1 className="text-3xl md:text-5xl font-extrabold text-secondary">
          Melayani Ibadah Anda Dengan Amanah &amp; Sesuai Sunnah
        </h1>
        <p className="text-gray-600 leading-relaxed">
          Ashr Tour berkomitmen penuh memberikan pelayanan akomodasi bintang,
          bimbingan ibadah khusyuk sesuai Al-Qur&apos;an dan As-Sunnah, serta
          kepastian jadwal penerbangan.
        </p>
      </section>

      {/* Grid Keunggulan */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-6 bg-offwhite border border-gray-200 rounded-xl space-y-3">
          <ShieldCheck className="h-10 w-10 text-primary" />
          <h2 className="text-xl font-bold text-secondary">
            Izin Resmi Kemenag
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            Izin PPIU Kemenag RI No. 123/YEAR/2026. Terdaftar resmi pada sistem
            SIMPU Kemenag.
          </p>
        </div>
        <div className="p-6 bg-offwhite border border-gray-200 rounded-xl space-y-3">
          <Award className="h-10 w-10 text-primary" />
          <h2 className="text-xl font-bold text-secondary">Akreditasi A</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            Meraih standar penjaminan mutu pelayanan tertinggi dari Kementerian
            Agama RI.
          </p>
        </div>
        <div className="p-6 bg-offwhite border border-gray-200 rounded-xl space-y-3">
          <HeartHandshake className="h-10 w-10 text-primary" />
          <h2 className="text-xl font-bold text-secondary">
            Pembimbing Berpengalaman
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            Setiap jamaah didampingi oleh Muthawwif dan Ustaz pembimbing ibadah
            profesional.
          </p>
        </div>
      </section>

      {/* SK PPIU PDF Embedded Viewer */}
      <section className="bg-secondary text-white p-8 rounded-2xl space-y-6">
        <div className="flex items-center gap-3">
          <FileText className="h-8 w-8 text-primary" />
          <div>
            <h2 className="text-2xl font-bold">Dokumen Izin Resmi SK PPIU</h2>
            <p className="text-sm text-gray-300">
              Surat Keputusan Menteri Agama Republik Indonesia
            </p>
          </div>
        </div>

        <div className="bg-white/10 p-4 sm:p-6 rounded-xl border border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-4">
            <div>
              <p className="font-mono text-sm text-primary font-semibold">
                SK_PPIU_ASHR_TOUR_2026.pdf
              </p>
              <p className="text-xs text-gray-300 mt-1">
                Status: Aktif &amp; Terverifikasi SIMPU
              </p>
            </div>
            <a
              href="/documents/sk-ppiu.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-primary hover:bg-primary-hover text-secondary font-bold px-5 py-2.5 rounded-md text-sm transition-all flex items-center gap-2 focus:ring-2 focus:ring-primary"
            >
              Buka File PDF <ExternalLink className="h-4 w-4" />
            </a>
          </div>

          {/* Fallback Object Viewer */}
          <div className="w-full h-96 rounded-lg overflow-hidden bg-black/20 border border-white/10 hidden sm:block">
            <object
              data="/documents/sk-ppiu.pdf"
              type="application/pdf"
              className="w-full h-full text-white text-center pt-20"
            >
              <p className="text-sm text-gray-300">
                Browser Anda tidak mendukung preview PDF.{' '}
                <a
                  href="/documents/sk-ppiu.pdf"
                  target="_blank"
                  className="text-primary underline"
                >
                  Klik di sini untuk mengunduh SK PPIU.
                </a>
              </p>
            </object>
          </div>
        </div>
      </section>
    </div>
  );
}
