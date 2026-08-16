-- ==============================================================================
-- 1. PACKAGES (Katalog Paket Umrah/Haji)
-- ==============================================================================
DROP TABLE IF EXISTS public.packages CASCADE;

CREATE TABLE public.packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL, -- Misal: 'REGULAR', 'VIP', 'RAMADHAN'
    duration_days INT4 NOT NULL CHECK (duration_days > 0),
    base_price NUMERIC(14, 2) NOT NULL CHECK (base_price >= 0),
    description TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Indexing Packages
CREATE INDEX idx_packages_slug ON public.packages(slug);
CREATE INDEX idx_packages_category ON public.packages(category);
CREATE INDEX idx_packages_deleted_at ON public.packages(deleted_at);


-- ==============================================================================
-- 2. SCHEDULES (Jadwal Keberangkatan & Varian Harga)
-- ==============================================================================
DROP TABLE IF EXISTS public.schedules CASCADE;

CREATE TABLE public.schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    package_id UUID NOT NULL REFERENCES public.packages(id) ON DELETE RESTRICT,
    departure_date DATE NOT NULL,
    return_date DATE NOT NULL,
    quota INT4 NOT NULL CHECK (quota > 0),
    remaining_quota INT4 NOT NULL CHECK (remaining_quota >= 0),
    price_quad NUMERIC(14, 2) NOT NULL CHECK (price_quad >= 0),
    price_triple NUMERIC(14, 2) DEFAULT NULL CHECK (price_triple IS NULL OR price_triple >= 0),
    price_double NUMERIC(14, 2) DEFAULT NULL CHECK (price_double IS NULL OR price_double >= 0),
    ebrochure_url TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    
    -- Validasi Tanggal & Kuota
    CONSTRAINT chk_schedules_dates CHECK (return_date >= departure_date),
    CONSTRAINT chk_schedules_quota CHECK (remaining_quota <= quota)
);

-- Indexing Schedules
CREATE INDEX idx_schedules_package_id ON public.schedules(package_id);
CREATE INDEX idx_schedules_departure_date ON public.schedules(departure_date);
CREATE INDEX idx_schedules_deleted_at ON public.schedules(deleted_at);


-- ==============================================================================
-- 3. ITINERARIES (Rencana Perjalanan Harian)
-- ==============================================================================
DROP TABLE IF EXISTS public.itineraries CASCADE;

CREATE TABLE public.itineraries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    schedule_id UUID NOT NULL REFERENCES public.schedules(id) ON DELETE CASCADE,
    day_number INT4 NOT NULL CHECK (day_number > 0),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    location TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL,
    
    -- 1 Jadwal hanya memiliki 1 itinerary per day_number
    CONSTRAINT itineraries_schedule_day_unique UNIQUE (schedule_id, day_number)
);

-- Indexing Itineraries
CREATE INDEX idx_itineraries_schedule_id ON public.itineraries(schedule_id);
CREATE INDEX idx_itineraries_deleted_at ON public.itineraries(deleted_at);

-- Refresh Schema Cache PostgREST
NOTIFY pgrst, 'reload schema';