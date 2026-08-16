-- ==============================================================================
-- 1. HELPER SIMPLE (Cek Admin/Staff & Toleran terhadap Status Active NULL)
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean 
LANGUAGE sql 
STABLE 
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() 
      AND role IN ('admin', 'super_admin', 'operator')
      AND (is_active IS TRUE OR is_active IS NULL)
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
-- 3. ENABLE ROW LEVEL SECURITY (RLS) ON ALL 19 TABLES (Tanpa emergency_contacts)
-- ==============================================================================

ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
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
-- 5. ADMIN POLICIES (FULL ACCESS TERHADAP SEMUA TABEL)
-- ==============================================================================

CREATE POLICY "Admin manage agents" ON public.agents FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage articles" ON public.articles FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage audit_logs" ON public.audit_logs FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage flights" ON public.flights FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage groups" ON public.groups FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage group_jamaah" ON public.group_jamaah FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage hotels" ON public.hotels FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage itineraries" ON public.itineraries FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage jamaah" ON public.jamaah FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage manasik_attendance" ON public.manasik_attendance FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage manasik_sessions" ON public.manasik_sessions FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage packages" ON public.packages FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage payments" ON public.payments FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage profiles" ON public.profiles FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage referrals" ON public.referrals FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage registrations" ON public.registrations FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage room_allocations" ON public.room_allocations FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage schedules" ON public.schedules FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage visas" ON public.visas FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ==============================================================================
-- 6. PUBLIC & USER POLICIES (READ-ONLY KATALOG & PUBLIC INSERT)
-- ==============================================================================

-- Katalog/Artikel Publik
CREATE POLICY "Public read articles" ON public.articles FOR SELECT USING (is_published = TRUE AND deleted_at IS NULL);
CREATE POLICY "Public read packages" ON public.packages FOR SELECT USING (deleted_at IS NULL);
CREATE POLICY "Public read schedules" ON public.schedules FOR SELECT USING (deleted_at IS NULL);
CREATE POLICY "Public read itineraries" ON public.itineraries FOR SELECT USING (deleted_at IS NULL);
CREATE POLICY "Public read flights" ON public.flights FOR SELECT USING (deleted_at IS NULL);
CREATE POLICY "Public read hotels" ON public.hotels FOR SELECT USING (deleted_at IS NULL);

-- Alur Pendaftaran Publik (Guest / User Biasa)
CREATE POLICY "Public insert registrations" ON public.registrations FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Public insert jamaah" ON public.jamaah FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Public insert payments" ON public.payments FOR INSERT WITH CHECK (TRUE);

-- Akses User Terautentikasi ke Profil Sendiri
CREATE POLICY "User read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "User update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- ==============================================================================
-- 7. SET USER SAAT INI SEBAGAI SUPER ADMIN ACTIVE
-- ==============================================================================

UPDATE public.profiles 
SET role = 'super_admin', is_active = TRUE 
WHERE id = auth.uid();