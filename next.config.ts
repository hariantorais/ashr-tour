import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    // 👈 Tambahkan dua opsi ini untuk mengizinkan gambar dari IP/IPv6 private Supabase
    dangerouslyAllowSVG: true,
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
};

export default nextConfig;
