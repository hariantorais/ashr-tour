-- ==============================================================================
-- 1. GROUPS (Rombongan / Kloter)
-- ==============================================================================
DROP TABLE IF EXISTS public.groups CASCADE;

CREATE TABLE public.groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    schedule_id UUID NOT NULL REFERENCES public.schedules(id) ON DELETE CASCADE,
    flight_id UUID DEFAULT NULL REFERENCES public.flights(id) ON DELETE SET NULL,
    hotel_makkah_id UUID DEFAULT NULL REFERENCES public.hotels(id) ON DELETE SET NULL,
    hotel_madinah_id UUID DEFAULT NULL REFERENCES public.hotels(id) ON DELETE SET NULL,
    group_name TEXT NOT NULL,
    max_capacity INT4 NOT NULL DEFAULT 40 CHECK (max_capacity > 0),
    current_members INT4 NOT NULL DEFAULT 0 CHECK (current_members >= 0),
    leader_name TEXT DEFAULT NULL,
    guide_name TEXT DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'FULL', 'COMPLETED', 'CANCELLED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Indexing Groups
CREATE INDEX idx_groups_schedule_id ON public.groups(schedule_id);
CREATE INDEX idx_groups_status ON public.groups(status);
CREATE INDEX idx_groups_deleted_at ON public.groups(deleted_at);


-- ==============================================================================
-- 2. GROUP JAMAAH (Anggota Rombongan)
-- ==============================================================================
DROP TABLE IF EXISTS public.group_jamaah CASCADE;

CREATE TABLE public.group_jamaah (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    jamaah_id UUID NOT NULL REFERENCES public.jamaah(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT group_jamaah_unique UNIQUE (group_id, jamaah_id)
);

-- Indexing Group Jamaah
CREATE INDEX idx_group_jamaah_group_id ON public.group_jamaah(group_id);
CREATE INDEX idx_group_jamaah_jamaah_id ON public.group_jamaah(jamaah_id);


-- ==============================================================================
-- 3. ROOM ALLOCATIONS (Pembagian Kamar Hotel)
-- ==============================================================================
DROP TABLE IF EXISTS public.room_allocations CASCADE;

CREATE TABLE public.room_allocations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    hotel_id UUID NOT NULL REFERENCES public.hotels(id) ON DELETE CASCADE, -- 🔑 Menentukan Hotel (Makkah/Madinah)
    jamaah_id UUID NOT NULL REFERENCES public.jamaah(id) ON DELETE CASCADE,
    room_number TEXT NOT NULL,
    room_type TEXT NOT NULL CHECK (room_type IN ('DOUBLE', 'TRIPLE', 'QUAD', 'SUITE', 'SINGLE')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    CONSTRAINT room_allocation_unique UNIQUE (hotel_id, jamaah_id) -- 1 Jemaah hanya punya 1 kamar per hotel
);

-- Indexing Room Allocations
CREATE INDEX idx_room_allocations_group_id ON public.room_allocations(group_id);
CREATE INDEX idx_room_allocations_hotel_jamaah ON public.room_allocations(hotel_id, jamaah_id);
CREATE INDEX idx_room_allocations_deleted_at ON public.room_allocations(deleted_at);


-- ==============================================================================
-- 4. MANASIK SESSIONS (Jadwal Kegiatan Manasik)
-- ==============================================================================
DROP TABLE IF EXISTS public.manasik_sessions CASCADE;

CREATE TABLE public.manasik_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    schedule_id UUID NOT NULL REFERENCES public.schedules(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    session_date TIMESTAMPTZ NOT NULL,
    location TEXT NOT NULL,
    instructor TEXT DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Indexing Manasik Sessions
CREATE INDEX idx_manasik_sessions_schedule_id ON public.manasik_sessions(schedule_id);
CREATE INDEX idx_manasik_sessions_deleted_at ON public.manasik_sessions(deleted_at);


-- ==============================================================================
-- 5. MANASIK ATTENDANCE (Presensi Manasik)
-- ==============================================================================
DROP TABLE IF EXISTS public.manasik_attendance CASCADE;

CREATE TABLE public.manasik_attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    manasik_session_id UUID NOT NULL REFERENCES public.manasik_sessions(id) ON DELETE CASCADE,
    jamaah_id UUID NOT NULL REFERENCES public.jamaah(id) ON DELETE CASCADE,
    attended BOOLEAN NOT NULL DEFAULT FALSE,
    check_in_time TIMESTAMPTZ DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    CONSTRAINT manasik_attendance_unique UNIQUE (manasik_session_id, jamaah_id) -- 🔑 Anti Absen Ganda
);

-- Indexing Manasik Attendance
CREATE INDEX idx_manasik_attendance_session_id ON public.manasik_attendance(manasik_session_id);
CREATE INDEX idx_manasik_attendance_jamaah_id ON public.manasik_attendance(jamaah_id);
CREATE INDEX idx_manasik_attendance_deleted_at ON public.manasik_attendance(deleted_at);


-- ==============================================================================
-- 6. REFERRALS (Komisi Agen / Referral)
-- ==============================================================================
DROP TABLE IF EXISTS public.referrals CASCADE;

CREATE TABLE public.referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id UUID NOT NULL UNIQUE REFERENCES public.registrations(id) ON DELETE CASCADE, -- 🔑 1 Pendaftaran = 1 Komisi
    agent_id UUID NOT NULL REFERENCES public.agents(id) ON DELETE RESTRICT,
    commission_amount NUMERIC(14, 2) NOT NULL CHECK (commission_amount >= 0),
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'PAID', 'REJECTED')),
    paid_at TIMESTAMPTZ DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Indexing Referrals
CREATE INDEX idx_referrals_registration_id ON public.referrals(registration_id);
CREATE INDEX idx_referrals_agent_id ON public.referrals(agent_id);
CREATE INDEX idx_referrals_status ON public.referrals(status);
CREATE INDEX idx_referrals_deleted_at ON public.referrals(deleted_at);

-- Refresh Schema Cache
NOTIFY pgrst, 'reload schema';