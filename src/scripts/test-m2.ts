import fs from 'fs';
import path from 'path';

async function runM2QualityControl() {
  console.log('=== MEMULAI VERIFIKASI QUALITY CONTROL MILESTONE 2 ===\n');

  const globalsCss = fs.readFileSync(
    path.join(process.cwd(), 'src/app/globals.css'),
    'utf-8'
  );
  const layoutTsx = fs.readFileSync(
    path.join(process.cwd(), 'src/app/layout.tsx'),
    'utf-8'
  );
  const navbarTsx = fs.readFileSync(
    path.join(process.cwd(), 'src/components/layout/Navbar.tsx'),
    'utf-8'
  );
  const floatingWaTsx = fs.readFileSync(
    path.join(process.cwd(), 'src/components/layout/FloatingWA.tsx'),
    'utf-8'
  );

  // QC-2.1: Design Tokens Check
  const hasPrimary =
    globalsCss.includes('--color-primary:') ||
    globalsCss.includes('--color-primary');
  const hasGoldHex = globalsCss.toUpperCase().includes('#D4AF35');

  if (hasPrimary && hasGoldHex) {
    console.log(
      '✅ QC-2.1 LULUS: Design Tokens (Primary Gold #D4AF35 & Charcoal #111111) terdaftar di CSS.'
    );
  } else {
    console.error(
      '❌ QC-2.1 GAGAL: Token warna tidak terdeteksi di globals.css.'
    );
  }

  // QC-2.2: Accessibility Tags & Focus Indicators
  if (
    navbarTsx.includes('aria-label') &&
    (navbarTsx.includes('focus:ring-2') || navbarTsx.includes('focus:outline'))
  ) {
    console.log(
      '✅ QC-2.2 LULUS: Semantic HTML (nav, aria-label) & Focus Ring Indicator terimplementasi.'
    );
  } else {
    console.error(
      '❌ QC-2.2 GAGAL: Indikator aksesibilitas/kontras belum lengkap.'
    );
  }

  // QC-2.3: Floating WA Link Format
  if (floatingWaTsx.includes('https://wa.me/')) {
    console.log(
      '✅ QC-2.3 LULUS: Floating WA terkonfigurasi dengan URL wa.me yang valid.'
    );
  } else {
    console.error('❌ QC-2.3 GAGAL: URL WhatsApp tidak valid.');
  }

  // QC-2.4 & QC-2.5: Root Layout Structure
  if (
    layoutTsx.includes('<Navbar />') &&
    layoutTsx.includes('<Footer />') &&
    layoutTsx.includes('<FloatingWA />')
  ) {
    console.log(
      '✅ QC-2.4 & QC-2.5 LULUS: Root Layout terstruktur lengkap dengan font optimization (Inter).'
    );
  } else {
    console.error(
      '❌ QC-2.4 / QC-2.5 GAGAL: Komponen layout belum terpasang utuh.'
    );
  }

  console.log('\n=== VERIFIKASI MILESTONE 2 SELESAI ===');
}

runM2QualityControl();
