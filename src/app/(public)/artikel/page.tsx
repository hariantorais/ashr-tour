'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function ArtikelPage() {
  const [search, setSearch] = useState('');

  const articles = [
    {
      slug: 'panduan-lengkap-umroh-pertama-kali',
      title: 'Panduan Lengkap Umroh Pertama Kali',
      excerpt:
        'Persiapan fisik dan tata cara ibadah sebelum menuju tanah suci.',
    },
    {
      slug: 'syarat-dan-ketentuan-visa-umroh-2026',
      title: 'Syarat dan Ketentuan Visa Umroh 2026',
      excerpt: 'Aturan terbaru regulasi penerbitan visa dari Kemenag RI.',
    },
  ];

  const filtered = articles.filter((a) =>
    a.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-4">
        <h1 className="text-3xl font-extrabold text-secondary">
          Artikel &amp; Edukasi Umroh
        </h1>
        <input
          type="text"
          placeholder="Cari artikel ibadah..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:outline-hidden"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((item) => (
          <div
            key={item.slug}
            className="p-6 bg-offwhite border border-gray-200 rounded-xl space-y-3"
          >
            <h2 className="text-xl font-bold text-secondary hover:text-primary transition-colors">
              <Link href={`/artikel/${item.slug}`}>{item.title}</Link>
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              {item.excerpt}
            </p>
            <Link
              href={`/artikel/${item.slug}`}
              className="inline-block text-sm font-bold text-primary hover:underline"
            >
              Baca Selengkapnya &rarr;
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
