import DOMPurify from 'isomorphic-dompurify';
import { notFound } from 'next/navigation';

export const revalidate = 3600;

export default async function ArtikelDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!slug) notFound();

  // HTML dari output WYSIWYG editor
  const rawHtmlContent = `
    <p>Melaksanakan ibadah umroh membutuhkan pemahaman rukun sah sesuai petunjuk Rasulullah SAW.</p>
    <h3>Rukun Umroh Utama:</h3>
    <ul>
      <li>Ihram dari Miqat</li>
      <li>Tawaf mengelilingi Ka'bah</li>
      <li>Sa'i antara Shafa dan Marwah</li>
      <li>Tahallul (memotong rambut)</li>
    </ul>
  `;

  // Sanitasi XSS dengan DOMPurify
  const cleanHtml = DOMPurify.sanitize(rawHtmlContent);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Panduan Lengkap Umroh Pertama Kali',
    author: { '@type': 'Organization', name: 'Ashr Tour' },
    publisher: { '@type': 'Organization', name: 'Ashr Tour' },
  };

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1 className="text-3xl md:text-5xl font-extrabold text-secondary capitalize">
        {slug.replace(/-/g, ' ')}
      </h1>
      <div
        className="prose max-w-none text-gray-700 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: cleanHtml }}
      />
    </article>
  );
}
