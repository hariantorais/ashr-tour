import type { Metadata } from 'next';

interface SEOProps {
  title: string;
  description: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article';
}

export function generateMetadata({
  title,
  description,
  image = '/images/og-default.jpg',
  url = 'https://ashrtour.com',
  type = 'website',
}: SEOProps): Metadata {
  const fullTitle = `${title} | Ashr Tour`;

  return {
    title: fullTitle,
    description,
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: 'Ashr Tour',
      images: [{ url: image }],
      type,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image],
    },
  };
}

export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: 'Ashr Tour',
    url: 'https://ashrtour.com',
    logo: 'https://ashrtour.com/logo.png',
    telephone: '+6281234567890',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Jl. Utama Ashr Tour No. 88',
      addressLocality: 'Jakarta Selatan',
      addressCountry: 'ID',
    },
  };
}

export function generateFAQSchema(
  faqs: { question: string; answer: string }[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}
