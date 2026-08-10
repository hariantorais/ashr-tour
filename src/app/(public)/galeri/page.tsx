'use client';

import Image from 'next/image';
import { useState } from 'react';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';

export default function GaleriPage() {
  const [index, setIndex] = useState(-1);

  const photos = [
    {
      src: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?q=80&w=1200',
      title: 'Pelepasan & Keberangkatan Jamaah',
    },
    {
      src: 'https://images.unsplash.com/photo-1564769625905-50e93615e769?q=80&w=1200',
      title: 'Tawaf Khusyuk di Masjidil Haram',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-3">
        <h1 className="text-3xl md:text-4xl font-extrabold text-secondary">
          Galeri Dokumentasi
        </h1>
        <p className="text-gray-600">
          Dokumentasi momen perjalanan ibadah umroh bersama Ashr Tour.
        </p>
      </div>

      {/* Grid Foto Lightbox */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {photos.map((photo, i) => (
          <div
            key={i}
            onClick={() => setIndex(i)}
            className="group relative h-64 rounded-xl overflow-hidden cursor-pointer bg-gray-100 border border-gray-200"
          >
            <Image
              src={photo.src}
              alt={photo.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
              <span className="text-white font-semibold text-sm">
                {photo.title}
              </span>
            </div>
          </div>
        ))}
      </div>

      <Lightbox
        open={index >= 0}
        close={() => setIndex(-1)}
        slides={photos.map((p) => ({ src: p.src }))}
      />

      {/* Video Embed Section */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-secondary">
          Video Manasik &amp; Perjalanan
        </h2>
        <div className="aspect-video w-full max-w-4xl mx-auto rounded-2xl overflow-hidden border border-gray-200 shadow-md">
          <iframe
            src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"
            title="Video Dokumentasi Ashr Tour"
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
