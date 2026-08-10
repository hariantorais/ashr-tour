-- ============================================================================
-- 1. HAK AKSES DASAR SCHEME & TABEL (GRANT PERMISSIONS)
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Publik & User Terautentikasi dapat membaca & menulis sesuai RLS Policy
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;

-- Default Grant untuk Tabel Baru di Masa Depan
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO anon, authenticated, service_role;


-- ============================================================================
-- 2. AKTIFKAN RLS UNTUK SELURUH TABEL
-- ============================================================================
ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_jamaah ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hotels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jamaah ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manasik_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manasik_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visas ENABLE ROW LEVEL SECURITY;


-- ============================================================================
-- 3. POLICY: PUBLIK / ANONIM (HANYA BACA KATALOG)
-- ============================================================================
DROP POLICY IF EXISTS "Public read published articles" ON public.articles;
CREATE POLICY "Public read published articles" ON public.articles FOR SELECT USING (is_published = TRUE AND deleted_at IS NULL);

DROP POLICY IF EXISTS "Public read packages" ON public.packages;
CREATE POLICY "Public read packages" ON public.packages FOR SELECT USING (deleted_at IS NULL);

DROP POLICY IF EXISTS "Public read schedules" ON public.schedules;
CREATE POLICY "Public read schedules" ON public.schedules FOR SELECT USING (deleted_at IS NULL);

DROP POLICY IF EXISTS "Public read itineraries" ON public.itineraries;
CREATE POLICY "Public read itineraries" ON public.itineraries FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Public read flights" ON public.flights;
CREATE POLICY "Public read flights" ON public.flights FOR SELECT USING (deleted_at IS NULL);

DROP POLICY IF EXISTS "Public read hotels" ON public.hotels;
CREATE POLICY "Public read hotels" ON public.hotels FOR SELECT USING (deleted_at IS NULL);


-- ============================================================================
-- 4. POLICY: USER / JAMAAH (DATA PRIBADI)
-- ============================================================================
DROP POLICY IF EXISTS "User read own profile" ON public.profiles;
CREATE POLICY "User read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "User update own profile" ON public.profiles;
CREATE POLICY "User update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "User read own registrations" ON public.registrations;
CREATE POLICY "User read own registrations" ON public.registrations FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NULL);

DROP POLICY IF EXISTS "User read own jamaah" ON public.jamaah;
CREATE POLICY "User read own jamaah" ON public.jamaah FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.registrations r WHERE r.id = jamaah.registration_id AND r.user_id = auth.uid())
  AND deleted_at IS NULL
);

DROP POLICY IF EXISTS "User read own payments" ON public.payments;
CREATE POLICY "User read own payments" ON public.payments FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.registrations r WHERE r.id = payments.registration_id AND r.user_id = auth.uid())
  AND deleted_at IS NULL
);


-- ============================================================================
-- 5. POLICY: STAFF / OPERATOR (BACA SELURUH OPERASIONAL)
-- ============================================================================
DROP POLICY IF EXISTS "Staff read profiles" ON public.profiles;
CREATE POLICY "Staff read profiles" ON public.profiles FOR SELECT USING (public.is_staff());

DROP POLICY IF EXISTS "Staff read agents" ON public.agents;
CREATE POLICY "Staff read agents" ON public.agents FOR SELECT USING (public.is_staff());

DROP POLICY IF EXISTS "Staff read registrations" ON public.registrations;
CREATE POLICY "Staff read registrations" ON public.registrations FOR SELECT USING (public.is_staff());

DROP POLICY IF EXISTS "Staff read jamaah" ON public.jamaah;
CREATE POLICY "Staff read jamaah" ON public.jamaah FOR SELECT USING (public.is_staff());

DROP POLICY IF EXISTS "Staff read groups" ON public.groups;
CREATE POLICY "Staff read groups" ON public.groups FOR SELECT USING (public.is_staff());

DROP POLICY IF EXISTS "Staff read group_jamaah" ON public.group_jamaah;
CREATE POLICY "Staff read group_jamaah" ON public.group_jamaah FOR SELECT USING (public.is_staff());

DROP POLICY IF EXISTS "Staff read payments" ON public.payments;
CREATE POLICY "Staff read payments" ON public.payments FOR SELECT USING (public.is_staff());

DROP POLICY IF EXISTS "Staff read visas" ON public.visas;
CREATE POLICY "Staff read visas" ON public.visas FOR SELECT USING (public.is_staff());

DROP POLICY IF EXISTS "Staff read room_allocations" ON public.room_allocations;
CREATE POLICY "Staff read room_allocations" ON public.room_allocations FOR SELECT USING (public.is_staff());

DROP POLICY IF EXISTS "Staff read manasik" ON public.manasik_sessions;
CREATE POLICY "Staff read manasik" ON public.manasik_sessions FOR SELECT USING (public.is_staff());

DROP POLICY IF EXISTS "Staff read attendance" ON public.manasik_attendance;
CREATE POLICY "Staff read attendance" ON public.manasik_attendance FOR SELECT USING (public.is_staff());


-- ============================================================================
-- 6. POLICY: ADMIN & SUPER ADMIN (FULL ACCESS: SELECT, INSERT, UPDATE, DELETE)
-- ============================================================================
-- Menggunakan klausa FOR ALL dengan USING dan WITH CHECK yang konsisten
DROP POLICY IF EXISTS "Admin manage agents" ON public.agents;
CREATE POLICY "Admin manage agents" ON public.agents FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage articles" ON public.articles;
CREATE POLICY "Admin manage articles" ON public.articles FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage audit_logs" ON public.audit_logs;
CREATE POLICY "Admin manage audit_logs" ON public.audit_logs FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage emergency_contacts" ON public.emergency_contacts;
CREATE POLICY "Admin manage emergency_contacts" ON public.emergency_contacts FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage flights" ON public.flights;
CREATE POLICY "Admin manage flights" ON public.flights FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage groups" ON public.groups;
CREATE POLICY "Admin manage groups" ON public.groups FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage group_jamaah" ON public.group_jamaah;
CREATE POLICY "Admin manage group_jamaah" ON public.group_jamaah FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage hotels" ON public.hotels;
CREATE POLICY "Admin manage hotels" ON public.hotels FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage itineraries" ON public.itineraries;
CREATE POLICY "Admin manage itineraries" ON public.itineraries FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage jamaah" ON public.jamaah;
CREATE POLICY "Admin manage jamaah" ON public.jamaah FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage manasik_attendance" ON public.manasik_attendance;
CREATE POLICY "Admin manage manasik_attendance" ON public.manasik_attendance FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage manasik_sessions" ON public.manasik_sessions;
CREATE POLICY "Admin manage manasik_sessions" ON public.manasik_sessions FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage packages" ON public.packages;
CREATE POLICY "Admin manage packages" ON public.packages FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage payments" ON public.payments;
CREATE POLICY "Admin manage payments" ON public.payments FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage profiles" ON public.profiles;
CREATE POLICY "Admin manage profiles" ON public.profiles FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage referrals" ON public.referrals;
CREATE POLICY "Admin manage referrals" ON public.referrals FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage registrations" ON public.registrations;
CREATE POLICY "Admin manage registrations" ON public.registrations FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage room_allocations" ON public.room_allocations;
CREATE POLICY "Admin manage room_allocations" ON public.room_allocations FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage schedules" ON public.schedules;
CREATE POLICY "Admin manage schedules" ON public.schedules FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());

DROP POLICY IF EXISTS "Admin manage visas" ON public.visas;
CREATE POLICY "Admin manage visas" ON public.visas FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());