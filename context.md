# context.md - Blueprint & Aturan Bisnis Ashr Tour

## Ringkasan Proyek
Sistem Manajemen Travel Umroh (Ashr Tour) mencakup landing page publik, katalog paket, pendaftaran online, manajemen operasional, dan dashboard backoffice admin.

## Aturan Bisnis Kritis (Business Rules)
1. Kuota Paket: Menampilkan sisa kuota secara real-time. Jika 0, pendaftaran otomatis dikunci.
2. Keamanan Identitas (PDP): Field NIK, Nomor Paspor, dan Kartu Keluarga WAJIB dienkripsi di database menggunakan AES-256-GCM.
3. Validasi Paspor: Tanggal berlaku Paspor (expiry date) minimal HARUS 6 bulan dari tanggal keberangkatan (`departure_date`).
4. Skema Pembayaran: DP 30% dari total tagihan, Pelunasan 70%.
5. Tracking Visa & Dokumen: Fitur krusial untuk operasional lapangan.
6. Audit Log: Setiap perubahan data (INSERT, UPDATE, DELETE) harus tercatat di `audit_logs` secara otomatis via trigger.
7. Soft Delete: Gunakan `deleted_at IS NOT NULL` untuk memfilter data terhapus.

## Batasan Teknis
- Framework: Next.js 16 (App Router), TypeScript (Strict Mode, DILARANG `any`).
- Styling: Tailwind CSS v4 + Shadcn/ui.
- Database & Auth: Supabase PostgreSQL, RLS Policies, Supabase Auth.
- Validation: Zod schemas.
- Client Supabase Import: `@/lib/supabase/client`
- Server Supabase Import: `@/lib/supabase/server`