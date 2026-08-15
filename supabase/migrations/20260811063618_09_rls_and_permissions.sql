-- ==============================================================================
-- 1. HELPER FUNCTIONS (SECURITY DEFINER Mencegah Infinite Recursion)
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS public.user_role 
LANGUAGE sql 
STABLE 
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_super()
RETURNS boolean 
LANGUAGE sql 
STABLE 
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'super_admin') AND is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean 
LANGUAGE sql 
STABLE 
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'super_admin', 'operator') AND is_active = TRUE
  );
$$;

-- ==============================================================================
-- 2. GRANT PERMISSIONS & DEFAULT PRIVILEGES
-- ==============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO anon, authenticated, service_role;

-- ==============================================================================
-- 3. ENABLE ROW LEVEL SECURITY (RLS) ON ALL 20 TABLES
-- ==============================================================================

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

-- ==============================================================================
-- 4. CLEANUP OLD POLICIES (Mencegah Bentrok/Duplikasi)
-- ==============================================================================

DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname, tablename FROM pg_policies WHERE schemaname = 'public') LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', r.policyname, r.tablename);
    END LOOP;
END $$;

-- ==============================================================================
-- 5. PUBLIC POLICIES (Akses Anonim & Read-Only Katalog/Konten Publik)
-- ==============================================================================

CREATE POLICY "Public read published articles" ON public.articles 
  FOR SELECT USING (is_published = TRUE AND deleted_at IS NULL);

CREATE POLICY "Public read packages" ON public.packages 
  FOR SELECT USING (deleted_at IS NULL);

CREATE POLICY "Public read schedules" ON public.schedules 
  FOR SELECT USING (deleted_at IS NULL);

CREATE POLICY "Public read itineraries" ON public.itineraries 
  FOR SELECT USING (TRUE);

CREATE POLICY "Public read flights" ON public.flights 
  FOR SELECT USING (deleted_at IS NULL);

CREATE POLICY "Public read hotels" ON public.hotels 
  FOR SELECT USING (deleted_at IS NULL);

-- Alur Pendaftaran Publik (Guest / Member Tanpa Auth)
CREATE POLICY "Public insert registrations" ON public.registrations 
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Public insert jamaah" ON public.jamaah 
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Public insert emergency_contacts" ON public.emergency_contacts 
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Public insert payments" ON public.payments 
  FOR INSERT WITH CHECK (TRUE);

-- ==============================================================================
-- 6. USER / MEMBER POLICIES (Akses Terautentikasi terhadap Data Milik Sendiri)
-- ==============================================================================

-- Profile User
CREATE POLICY "User read own profile" ON public.profiles 
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "User update own profile" ON public.profiles 
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Registrations User
CREATE POLICY "User read own registrations" ON public.registrations 
  FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NULL);

-- Jamaah User
CREATE POLICY "User read own jamaah" ON public.jamaah 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.registrations r 
      WHERE r.id = jamaah.registration_id AND r.user_id = auth.uid()
    ) AND deleted_at IS NULL
  );

-- Emergency Contacts User
CREATE POLICY "User read own emergency contacts" ON public.emergency_contacts 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.jamaah j
      JOIN public.registrations r ON r.id = j.registration_id
      WHERE j.id = emergency_contacts.jamaah_id AND r.user_id = auth.uid()
    ) AND deleted_at IS NULL
  );

-- Payments User
CREATE POLICY "User read own payments" ON public.payments 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.registrations r 
      WHERE r.id = payments.registration_id AND r.user_id = auth.uid()
    ) AND deleted_at IS NULL
  );

-- ==============================================================================
-- 7. OPERATOR / STAFF POLICIES (Read All & Limited Update Operasional)
-- ==============================================================================

-- Read access untuk semua entitas operasional
CREATE POLICY "Staff read profiles" ON public.profiles FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff read agents" ON public.agents FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff read registrations" ON public.registrations FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff read jamaah" ON public.jamaah FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff read emergency_contacts" ON public.emergency_contacts FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff read groups" ON public.groups FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff read group_jamaah" ON public.group_jamaah FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff read payments" ON public.payments FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff read visas" ON public.visas FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff read room_allocations" ON public.room_allocations FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff read manasik" ON public.manasik_sessions FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff read attendance" ON public.manasik_attendance FOR SELECT USING (public.is_staff());
CREATE POLICY "Staff read referrals" ON public.referrals FOR SELECT USING (public.is_staff());

-- Mutasi Operasional Khusus Operator (Pendaftaran, Verifikasi Bayar, Manifest, Rooming & Visa)
CREATE POLICY "Staff update registrations" ON public.registrations FOR UPDATE USING (public.is_staff());
CREATE POLICY "Staff manage jamaah ops" ON public.jamaah FOR UPDATE USING (public.is_staff());
CREATE POLICY "Staff manage payments verif" ON public.payments FOR UPDATE USING (public.is_staff());
CREATE POLICY "Staff manage group_jamaah ops" ON public.group_jamaah FOR ALL USING (public.is_staff());
CREATE POLICY "Staff manage room_allocations ops" ON public.room_allocations FOR ALL USING (public.is_staff());
CREATE POLICY "Staff manage visas ops" ON public.visas FOR ALL USING (public.is_staff());
CREATE POLICY "Staff manage attendance ops" ON public.manasik_attendance FOR ALL USING (public.is_staff());

-- ==============================================================================
-- 8. ADMIN & SUPER ADMIN POLICIES (Full Administrative Access / ALL)
-- ==============================================================================

CREATE POLICY "Admin manage agents" ON public.agents FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage articles" ON public.articles FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage audit_logs" ON public.audit_logs FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage emergency_contacts" ON public.emergency_contacts FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage flights" ON public.flights FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage groups" ON public.groups FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage group_jamaah" ON public.group_jamaah FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage hotels" ON public.hotels FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage itineraries" ON public.itineraries FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage jamaah" ON public.jamaah FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage manasik_attendance" ON public.manasik_attendance FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage manasik_sessions" ON public.manasik_sessions FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage packages" ON public.packages FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage payments" ON public.payments FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage profiles" ON public.profiles FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage referrals" ON public.referrals FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage registrations" ON public.registrations FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage room_allocations" ON public.room_allocations FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage schedules" ON public.schedules FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());
CREATE POLICY "Admin manage visas" ON public.visas FOR ALL TO authenticated USING (public.is_admin_or_super()) WITH CHECK (public.is_admin_or_super());