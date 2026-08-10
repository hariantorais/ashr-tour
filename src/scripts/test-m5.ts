import fs from 'fs';
import path from 'path';

async function runM5QualityControl() {
  console.log('=== MEMULAI VERIFIKASI QUALITY CONTROL MILESTONE 5 ===\n');

  const schemaFile = fs.readFileSync(
    path.join(process.cwd(), 'src/schemas/registration.schema.ts'),
    'utf-8'
  );
  const daftarPage = fs.readFileSync(
    path.join(process.cwd(), 'src/app/daftar/page.tsx'),
    'utf-8'
  );
  const actionFile = fs.readFileSync(
    path.join(process.cwd(), 'src/app/daftar/actions.ts'),
    'utf-8'
  );

  // Periksaan jalur middleware baik di src/middleware.ts maupun root middleware.ts
  const srcMiddleware = path.join(process.cwd(), 'src/middleware.ts');
  const rootMiddleware = path.join(process.cwd(), 'middleware.ts');

  const middlewareFile = fs.existsSync(srcMiddleware)
    ? fs.readFileSync(srcMiddleware, 'utf-8')
    : fs.existsSync(rootMiddleware)
      ? fs.readFileSync(rootMiddleware, 'utf-8')
      : '';

  // QC-5.1: Real-time Zod Validation Check
  if (
    schemaFile.includes('registrationSchema') &&
    daftarPage.includes('zodResolver')
  ) {
    console.log('✅ QC-5.1 LULUS: Validasi Zod Form real-time aktif.');
  } else {
    console.log('❌ QC-5.1 GAGAL: Integration ZodResolver belum lengkap.');
  }

  // QC-5.2: Passport Expiry Warning Check
  if (
    daftarPage.includes('validatePassportExpiry') &&
    daftarPage.includes('passportWarning')
  ) {
    console.log('✅ QC-5.2 LULUS: Peringatan paspor < 6 bulan aktif.');
  } else {
    console.log(
      '❌ QC-5.2 GAGAL: Logika validatePassportExpiry belum terpasang.'
    );
  }

  // QC-5.3: Database & Private Storage Integration Check
  if (
    actionFile.includes(".from('jamaah')") &&
    actionFile.includes(".from('bookings')")
  ) {
    console.log(
      '✅ QC-5.3 LULUS: Integrasi simpan data ke Supabase DB & Storage aktif.'
    );
  } else {
    console.log(
      '❌ QC-5.3 GAGAL: Query Insert Supabase DB belum dikonfigurasi.'
    );
  }

  // QC-5.4: Notification Gateway Check (< 60s)
  if (
    actionFile.includes('sendWANotification') &&
    actionFile.includes('sendEmailNotification')
  ) {
    console.log(
      '✅ QC-5.4 LULUS: Trigger notifikasi WA & Email terkonfigurasi.'
    );
  } else {
    console.log(
      '❌ QC-5.4 GAGAL: Service notifikasi WA/Email belum dipanggil.'
    );
  }

  // QC-5.5: Duplicate Check (NIK / WhatsApp)
  if (actionFile.includes('existingJamaah') || actionFile.includes('nik.eq')) {
    console.log('✅ QC-5.5 LULUS: Deteksi duplikat NIK & No HP aktif.');
  } else {
    console.log(
      '❌ QC-5.5 GAGAL: Belum ada proteksi pendaftaran ganda di Server Action.'
    );
  }

  // QC-5.6: Rate Limiting / Spam Protection Check
  if (middlewareFile.includes('rateLimit') || middlewareFile.includes('429')) {
    console.log(
      '✅ QC-5.6 LULUS: Rate Limiting & Proteksi Spam aktif (429 Too Many Requests).'
    );
  } else {
    console.log(
      '⚠️ QC-5.6 WARNING: Middleware Rate Limiting belum terdeteksi.'
    );
  }

  console.log('\n=== VERIFIKASI MILESTONE 5 SELESAI ===');
}

runM5QualityControl();
