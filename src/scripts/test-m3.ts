import fs from 'fs';
import path from 'path';

async function runM3QualityControl() {
  console.log('=== MEMULAI VERIFIKASI QUALITY CONTROL MILESTONE 3 ===\n');

  const tentangKami = fs.readFileSync(
    path.join(process.cwd(), 'src/app/tentang-kami/page.tsx'),
    'utf-8'
  );
  const galeri = fs.readFileSync(
    path.join(process.cwd(), 'src/app/galeri/page.tsx'),
    'utf-8'
  );
  const artikelDetail = fs.readFileSync(
    path.join(process.cwd(), 'src/app/artikel/[slug]/page.tsx'),
    'utf-8'
  );
  const sitemap = fs.readFileSync(
    path.join(process.cwd(), 'src/app/sitemap.ts'),
    'utf-8'
  );

  // QC-3.1: SK PPIU Check
  if (tentangKami.includes('sk-ppiu.pdf') || tentangKami.includes('SK_PPIU')) {
    console.log('✅ QC-3.1 LULUS: Tautan/Viewer Dokumen SK PPIU terpasang.');
  } else {
    console.error('❌ QC-3.1 GAGAL: Dokumen SK PPIU belum terdeteksi.');
  }

  // QC-3.2: Lightbox & Video Check
  if (galeri.includes('Lightbox') && galeri.includes('iframe')) {
    console.log(
      '✅ QC-3.2 LULUS: Lightbox Foto & YouTube Video Embed terkonfigurasi.'
    );
  } else {
    console.error('❌ QC-3.2 GAGAL: Lightbox/Video belum lengkap.');
  }

  // QC-3.5: DOMPurify & JSON-LD Check
  if (
    artikelDetail.includes('DOMPurify.sanitize') &&
    artikelDetail.includes('application/ld+json')
  ) {
    console.log(
      '✅ QC-3.5 LULUS: Sanitasi DOMPurify & Dynamic JSON-LD Article aktif.'
    );
  } else {
    console.error('❌ QC-3.5 GAGAL: DOMPurify / JSON-LD belum terpasang.');
  }

  // QC-3.6: Sitemap Check
  if (sitemap.includes('MetadataRoute.Sitemap')) {
    console.log('✅ QC-3.6 LULUS: Dynamic Sitemap Generator aktif.');
  } else {
    console.error('❌ QC-3.6 GAGAL: Sitemap generator belum valid.');
  }

  console.log('\n=== VERIFIKASI MILESTONE 3 SELESAI ===');
}

runM3QualityControl();
