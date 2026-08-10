'use client';

import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const navigation = [
    { name: 'Beranda', href: '/' },
    { name: 'Paket Umroh', href: '/paket' },
    { name: 'Tentang Kami', href: '/tentang-kami' },
    { name: 'Galeri', href: '/galeri' },
    { name: 'FAQ', href: '/faq' },
    { name: 'Kontak', href: '/kontak' },
  ];

  return (
    <nav
      className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-xs"
      aria-label="Navigasi Utama"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight text-secondary focus:outline-hidden focus:ring-2 focus:ring-primary rounded-xs"
          >
            ASHR <span className="text-primary">TOUR</span>
          </Link>

          <div className="hidden md:flex items-center space-x-6">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-sm font-semibold text-gray-800 hover:text-primary transition-colors focus:outline-hidden focus:ring-2 focus:ring-primary rounded-xs px-2 py-1"
              >
                {item.name}
              </Link>
            ))}
            <Link
              href="/daftar"
              className="bg-primary hover:bg-primary-hover text-secondary font-bold px-5 py-2.5 rounded-md text-sm transition-all focus:outline-hidden focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              Daftar Sekarang
            </Link>
          </div>

          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className="text-secondary p-2 rounded-md focus:outline-hidden focus:ring-2 focus:ring-primary"
              aria-expanded={isOpen}
              aria-label="Buka menu navigasi"
            >
              {isOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 pt-2 pb-6 space-y-2">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className="block px-3 py-2.5 text-base font-semibold text-gray-800 hover:text-primary rounded-md"
            >
              {item.name}
            </Link>
          ))}
          <Link
            href="/daftar"
            onClick={() => setIsOpen(false)}
            className="block w-full text-center bg-primary text-secondary font-bold py-3 rounded-md text-sm mt-4"
          >
            Daftar Sekarang
          </Link>
        </div>
      )}
    </nav>
  );
}
