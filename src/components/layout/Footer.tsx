import Link from 'next/link';

export default function Footer() {
  return (
    <footer
      className="bg-secondary text-white border-t border-gray-800"
      aria-label="Footer Informasi"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <h3 className="text-xl font-bold tracking-wider text-primary">
              ASHR TOUR
            </h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              Layanan Travel Umroh & Haji Plus terpercaya dengan izin resmi PPIU
              Kemenag RI.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-primary mb-4">
              Navigasi
            </h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                <Link
                  href="/paket"
                  className="hover:text-primary transition-colors focus:ring-1 focus:ring-primary"
                >
                  Paket Umroh
                </Link>
              </li>
              <li>
                <Link
                  href="/tentang-kami"
                  className="hover:text-primary transition-colors focus:ring-1 focus:ring-primary"
                >
                  Profil PPIU
                </Link>
              </li>
              <li>
                <Link
                  href="/galeri"
                  className="hover:text-primary transition-colors focus:ring-1 focus:ring-primary"
                >
                  Galeri
                </Link>
              </li>
              <li>
                <Link
                  href="/faq"
                  className="hover:text-primary transition-colors focus:ring-1 focus:ring-primary"
                >
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-primary mb-4">
              Izin & Legalitas
            </h4>
            <p className="text-sm text-gray-300">
              Izin PPIU No:{' '}
              <span className="font-mono text-white font-semibold">
                123/YEAR/2026
              </span>
            </p>
            <p className="text-xs text-gray-400 mt-2">
              Terakreditasi A oleh Kementerian Agama RI.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-primary mb-4">
              Kontak
            </h4>
            <p className="text-sm text-gray-300">
              Jl. Utama Ashr Tour No. 88, Indonesia
            </p>
            <p className="text-sm text-gray-300 mt-1">
              Email: info@ashrtour.com
            </p>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} Ashr Tour. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
