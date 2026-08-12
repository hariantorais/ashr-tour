-- Groups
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

-- Group Jamaah
CREATE TABLE public.group_jamaah (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    jamaah_id UUID NOT NULL REFERENCES public.jamaah(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT group_jamaah_unique UNIQUE (group_id, jamaah_id)
);

-- Room Allocations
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

-- Manasik Sessions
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

-- Manasik Attendance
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

-- Referrals
CREATE TABLE public.referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id UUID NOT NULL REFERENCES public.registrations(id) ON DELETE CASCADE,
    agent_id UUID NOT NULL REFERENCES public.agents(id) ON DELETE RESTRICT,
    commission_amount NUMERIC NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);