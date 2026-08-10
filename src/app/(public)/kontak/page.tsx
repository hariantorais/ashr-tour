import { generateMetadata } from '@/lib/seo';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = generateMetadata({
  title: 'Kontak & Lokasi Kantor',
  description:
    'Hubungi konsultan ibadah Ashr Tour atau kunjungi kantor operasional kami.',
});

export const revalidate = 3600;

export default function KontakPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-extrabold text-secondary">
          Hubungi Kantor Operasional
        </h1>
        <p className="text-gray-600">
          Tim konsultan ibadah kami siap melayani dan memberikan informasi
          lengkap rencana perjalanan Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Info Detail */}
        <div className="space-y-6 bg-offwhite p-6 rounded-2xl border border-gray-200">
          <div className="flex gap-4 items-start">
            <MapPin className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
            <div>
              <h2 className="font-bold text-secondary">Alamat Utama</h2>
              <p className="text-sm text-gray-600 mt-1">
                Jl. Utama Ashr Tour No. 88, Jakarta Selatan, Indonesia
              </p>
            </div>
          </div>
          <div className="flex gap-4 items-start">
            <Phone className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
            <div>
              <h2 className="font-bold text-secondary">Telepon / WhatsApp</h2>
              <p className="text-sm text-gray-600 mt-1">+62 812-3456-7890</p>
            </div>
          </div>
          <div className="flex gap-4 items-start">
            <Mail className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
            <div>
              <h2 className="font-bold text-secondary">Email Resmi</h2>
              <p className="text-sm text-gray-600 mt-1">info@ashrtour.com</p>
            </div>
          </div>
          <div className="flex gap-4 items-start">
            <Clock className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
            <div>
              <h2 className="font-bold text-secondary">Jam Operasional</h2>
              <p className="text-sm text-gray-600 mt-1">
                Senin - Sabtu: 08.00 - 17.00 WIB
              </p>
            </div>
          </div>
        </div>

        {/* Google Maps Embed */}
        <div className="lg:col-span-2 h-[420px] bg-gray-200 rounded-2xl overflow-hidden border border-gray-200 shadow-xs">
          <iframe
            title="Lokasi Kantor Operasional Ashr Tour"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.2828556396485!2d106.8249641!3d-6.2263884!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f3e0708f5127%3A0xb35158a1d7f1d44f!2sMonumen%20Nasional!5e0!3m2!1sid!2sid!4v1680000000000!5m2!1sid!2sid"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  );
}
