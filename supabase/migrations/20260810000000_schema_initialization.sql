-- ============================================================================
-- 1. EXTENSIONS
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================================
-- 2. ENUMS
-- ============================================================================
CREATE TYPE public.payment_status AS ENUM ('unpaid', 'dp_paid', 'fully_paid', 'refunded');
CREATE TYPE public.registration_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled');
CREATE TYPE public.room_type AS ENUM ('quad', 'triple', 'double');
CREATE TYPE public.user_role AS ENUM ('super_admin', 'admin', 'operator', 'viewer');
CREATE TYPE public.visa_status AS ENUM ('not_submitted', 'process', 'approved', 'rejected');

-- ============================================================================
-- 3. TABLES (Urutan Disesuaikan Berdasarkan Relasi Foreign Key)
-- ============================================================================

-- Table: agents
CREATE TABLE public.agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL UNIQUE,
    agent_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Table: articles
CREATE TABLE public.articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL,
    cover_image_url TEXT DEFAULT NULL,
    author_name TEXT DEFAULT NULL,
    is_published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMPTZ DEFAULT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Table: audit_logs
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name TEXT NOT NULL,
    action TEXT NOT NULL,
    record_id TEXT DEFAULT NULL,
    old_data JSONB DEFAULT NULL,
    new_data JSONB DEFAULT NULL,
    user_id UUID DEFAULT NULL,
    ip_address TEXT DEFAULT NULL,
    user_agent TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Table: flights
CREATE TABLE public.flights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    flight_number TEXT NOT NULL,
    airline_name TEXT NOT NULL,
    departure_airport TEXT NOT NULL,
    arrival_airport TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Table: hotels
CREATE TABLE public.hotels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    city TEXT NOT NULL,
    star_rating INT2 NOT NULL,
    distance_meters INT4 DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Table: packages
CREATE TABLE public.packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    duration_days INT4 NOT NULL,
    base_price NUMERIC NOT NULL,
    description TEXT DEFAULT NULL,
    ebrochure_url TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Table: profiles
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY,
    full_name TEXT DEFAULT NULL,
    phone TEXT DEFAULT NULL,
    role public.user_role NOT NULL DEFAULT 'viewer'::public.user_role,
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMPTZ DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Table: schedules
CREATE TABLE public.schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    package_id UUID NOT NULL REFERENCES public.packages(id) ON DELETE RESTRICT,
    departure_date DATE NOT NULL,
    return_date DATE NOT NULL,
    quota INT4 NOT NULL,
    remaining_quota INT4 NOT NULL,
    price_quad NUMERIC NOT NULL,
    price_triple NUMERIC DEFAULT NULL,
    price_double NUMERIC DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Table: itineraries
CREATE TABLE public.itineraries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    schedule_id UUID NOT NULL REFERENCES public.schedules(id) ON DELETE CASCADE,
    day_number INT4 NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    location TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: manasik_sessions
CREATE TABLE public.manasik_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    schedule_id UUID NOT NULL REFERENCES public.schedules(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    session_date TIMESTAMPTZ NOT NULL,
    location TEXT NOT NULL,
    instructor TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Table: registrations
CREATE TABLE public.registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_number TEXT NOT NULL UNIQUE,
    schedule_id UUID NOT NULL REFERENCES public.schedules(id) ON DELETE RESTRICT,
    user_id UUID DEFAULT NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
    agent_id UUID DEFAULT NULL CONSTRAINT fk_registrations_agents REFERENCES public.agents(id) ON DELETE SET NULL,
    room_type public.room_type NOT NULL DEFAULT 'quad'::public.room_type,
    total_amount NUMERIC NOT NULL,
    payment_status public.payment_status NOT NULL DEFAULT 'unpaid'::public.payment_status,
    status public.registration_status NOT NULL DEFAULT 'pending'::public.registration_status,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Table: jamaah
CREATE TABLE public.jamaah (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id UUID NOT NULL REFERENCES public.registrations(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    gender VARCHAR(1) NOT NULL,
    nik_encrypted TEXT NOT NULL,
    phone_encrypted TEXT NOT NULL,
    email_encrypted TEXT NOT NULL,
    birth_date DATE DEFAULT NULL,
    address TEXT DEFAULT NULL,
    emergency_contact_encrypted TEXT DEFAULT NULL,
    emergency_phone_encrypted TEXT DEFAULT NULL,
    passport_number_encrypted TEXT DEFAULT NULL,
    passport_expiry DATE DEFAULT NULL,
    ktp_file_url TEXT DEFAULT NULL,
    kartu_keluarga_encrypted TEXT DEFAULT NULL,
    passport_file_url TEXT DEFAULT NULL,
    photo_file_url TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Table: emergency_contacts
CREATE TABLE public.emergency_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    jamaah_id UUID NOT NULL REFERENCES public.jamaah(id) ON DELETE CASCADE,
    contact_name TEXT NOT NULL,
    relationship TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Table: groups
CREATE TABLE public.groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    schedule_id UUID NOT NULL REFERENCES public.schedules(id) ON DELETE CASCADE,
    flight_id UUID DEFAULT NULL REFERENCES public.flights(id) ON DELETE SET NULL,
    hotel_makkah_id UUID DEFAULT NULL REFERENCES public.hotels(id) ON DELETE SET NULL,
    hotel_madinah_id UUID DEFAULT NULL REFERENCES public.hotels(id) ON DELETE SET NULL,
    group_name TEXT NOT NULL,
    max_capacity INT4 DEFAULT 40,
    current_members INT4 DEFAULT 0,
    leader_name TEXT DEFAULT NULL,
    guide_name TEXT DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Table: group_jamaah
CREATE TABLE public.group_jamaah (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    jamaah_id UUID NOT NULL REFERENCES public.jamaah(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT group_jamaah_unique UNIQUE (group_id, jamaah_id)
);

-- Table: manasik_attendance
CREATE TABLE public.manasik_attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    manasik_session_id UUID NOT NULL REFERENCES public.manasik_sessions(id) ON DELETE CASCADE,
    jamaah_id UUID NOT NULL REFERENCES public.jamaah(id) ON DELETE CASCADE,
    attended BOOLEAN DEFAULT FALSE,
    check_in_time TIMESTAMPTZ DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Table: payments
CREATE TABLE public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id UUID NOT NULL REFERENCES public.registrations(id) ON DELETE CASCADE,
    payment_type TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    payment_method TEXT DEFAULT NULL,
    due_date DATE DEFAULT NULL,
    paid_at TIMESTAMPTZ DEFAULT NULL,
    proof_url TEXT DEFAULT NULL,
    status TEXT DEFAULT 'pending',
    midtrans_order_id TEXT DEFAULT NULL,
    midtrans_transaction_id TEXT DEFAULT NULL,
    gateway_response JSONB DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    verified_by UUID DEFAULT NULL,
    verified_at TIMESTAMPTZ DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Table: referrals
CREATE TABLE public.referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id UUID NOT NULL REFERENCES public.registrations(id) ON DELETE CASCADE,
    agent_id UUID NOT NULL REFERENCES public.agents(id) ON DELETE RESTRICT,
    commission_amount NUMERIC NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Table: room_allocations
CREATE TABLE public.room_allocations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    jamaah_id UUID NOT NULL REFERENCES public.jamaah(id) ON DELETE CASCADE,
    room_number TEXT NOT NULL,
    room_type TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Table: visas
CREATE TABLE public.visas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    jamaah_id UUID NOT NULL REFERENCES public.jamaah(id) ON DELETE CASCADE,
    visa_number TEXT DEFAULT NULL,
    status public.visa_status NOT NULL DEFAULT 'not_submitted'::public.visa_status,
    issued_date DATE DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- ============================================================================
-- 4. FUNCTIONS & HELPER ROUTINES
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_super()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() 
      AND role IN ('admin', 'super_admin') 
      AND is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() 
      AND role IN ('admin', 'super_admin', 'operator') 
      AND is_active = TRUE
  );
$$;