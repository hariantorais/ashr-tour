'use client';

import { generateFAQSchema } from '@/lib/seo';
import * as Accordion from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';

export default function FAQPage() {
  const faqCategories = [
    {
      category: 'Umum & Legalitas',
      items: [
        {
          question: 'Apakah Ashr Tour sudah memiliki izin resmi PPIU?',
          answer:
            'Ya, Ashr Tour telah terdaftar resmi sebagai Penyelenggara Perjalanan Ibadah Umrah (PPIU) Kemenag RI dengan nomor izin 123/YEAR/2026.',
        },
        {
          question: 'Fasilitas apa saja yang sudah termasuk dalam paket umroh?',
          answer:
            'Seluruh paket sudah mencakup Tiket Pesawat PP, Visa Umroh, Akomodasi Hotel, Makan 3x sehari, Transportasi Bus AC di Arab Saudi, Perlengkapan Umroh, dan Bimbingan Muthawwif.',
        },
      ],
    },
    {
      category: 'Pendaftaran & Persyaratan',
      items: [
        {
          question: 'Apa saja dokumen yang dibutuhkan untuk mendaftar?',
          answer:
            'Dokumen wajib meliputi: Paspor (masa berlaku minimal 6 bulan), KTP, Kartu Keluarga, Buku Nikah (bagi suami istri), dan Pas Foto background putih 4x6.',
        },
        {
          question: 'Bagaimana alur pendaftaran secara online?',
          answer:
            'Pilih jadwal keberangkatan pada halaman Paket Umroh, klik "Daftar", isi data jamaah, lalu lakukan konfirmasi pembayaran DP.',
        },
      ],
    },
    {
      category: 'Pembayaran & Keberangkatan',
      items: [
        {
          question: 'Bagaimana sistem dan skema pembayaran?',
          answer:
            'Pembayaran awal berupa Uang Muka (DP) sebesar 30%, dan Pelunasan sisa 70% selambat-lambatnya H-30 sebelum tanggal keberangkatan.',
        },
      ],
    },
  ];

  // Flatten FAQs untuk JSON-LD
  const allFaqs = faqCategories.flatMap((c) => c.items);
  const faqSchema = generateFAQSchema(allFaqs);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="text-center space-y-3">
        <h1 className="text-3xl md:text-4xl font-extrabold text-secondary">
          Pertanyaan Umum (FAQ)
        </h1>
        <p className="text-gray-600">
          Jawaban lengkap seputar legalitas, pendaftaran, dan pelaksanaan ibadah
          bersama Ashr Tour.
        </p>
      </div>

      <div className="space-y-8">
        {faqCategories.map((cat, idx) => (
          <div key={idx} className="space-y-4">
            <h2 className="text-xl font-bold text-primary border-b border-gray-200 pb-2">
              {cat.category}
            </h2>
            <Accordion.Root type="single" collapsible className="space-y-3">
              {cat.items.map((item, itemIdx) => (
                <Accordion.Item
                  key={itemIdx}
                  value={`item-${idx}-${itemIdx}`}
                  className="bg-offwhite border border-gray-200 rounded-lg overflow-hidden"
                >
                  <Accordion.Header>
                    <Accordion.Trigger className="w-full p-4 text-left font-bold text-secondary flex justify-between items-center hover:text-primary transition-colors focus:ring-2 focus:ring-primary">
                      {item.question}
                      <ChevronDown className="h-5 w-5 text-gray-500 transition-transform duration-200" />
                    </Accordion.Trigger>
                  </Accordion.Header>
                  <Accordion.Content className="px-4 pb-4 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3">
                    {item.answer}
                  </Accordion.Content>
                </Accordion.Item>
              ))}
            </Accordion.Root>
          </div>
        ))}
      </div>
    </div>
  );
}
