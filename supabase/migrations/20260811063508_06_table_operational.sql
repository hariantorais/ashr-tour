-- ==============================================================================
-- 1. FLIGHTS (Penerbangan)
-- ==============================================================================
DROP TABLE IF EXISTS public.flights CASCADE;

CREATE TABLE public.flights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    flight_number TEXT NOT NULL,
    airline_name TEXT NOT NULL,
    departure_airport TEXT NOT NULL,
    arrival_airport TEXT NOT NULL,
    departure_time TIMESTAMPTZ DEFAULT NULL,
    arrival_time TIMESTAMPTZ DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Indexing Flights
CREATE INDEX idx_flights_deleted_at ON public.flights(deleted_at);


-- ==============================================================================
-- 2. HOTELS (Akomodasi)
-- ==============================================================================
DROP TABLE IF EXISTS public.hotels CASCADE;

CREATE TABLE public.hotels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    city TEXT NOT NULL,
    star_rating INT2 NOT NULL CHECK (star_rating BETWEEN 1 AND 5), -- Validasi rating 1-5
    distance_meters INT4 DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Indexing Hotels
CREATE INDEX idx_hotels_city ON public.hotels(city);
CREATE INDEX idx_hotels_deleted_at ON public.hotels(deleted_at);


-- ==============================================================================
-- 3. PAYMENTS (Transaksi Pembayaran)
-- ==============================================================================
DROP TABLE IF EXISTS public.payments CASCADE;

CREATE TABLE public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id UUID NOT NULL REFERENCES public.registrations(id) ON DELETE CASCADE,
    payment_type TEXT NOT NULL, -- Misal: 'DOWN_PAYMENT', 'FULL_PAYMENT', 'INSTALLMENT'
    amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0), -- Presisi Rupiah & Anti Minus
    payment_method TEXT DEFAULT NULL, -- Misal: 'BANK_TRANSFER', 'MIDTRANS'
    due_date DATE DEFAULT NULL,
    paid_at TIMESTAMPTZ DEFAULT NULL,
    proof_url TEXT DEFAULT NULL,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PAID', 'VERIFIED', 'REJECTED', 'EXPIRED')),
    midtrans_order_id TEXT DEFAULT NULL,
    midtrans_transaction_id TEXT DEFAULT NULL,
    gateway_response JSONB DEFAULT NULL,
    notes TEXT DEFAULT NULL,
    verified_by UUID DEFAULT NULL REFERENCES public.profiles(id) ON DELETE SET NULL, -- Connect ke Admin Profile
    verified_at TIMESTAMPTZ DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Indexing Payments
CREATE INDEX idx_payments_registration_id ON public.payments(registration_id);
CREATE INDEX idx_payments_status ON public.payments(status);
CREATE INDEX idx_payments_midtrans_order ON public.payments(midtrans_order_id);
CREATE INDEX idx_payments_deleted_at ON public.payments(deleted_at);


-- ==============================================================================
-- 4. VISAS (Dokumen Visa Jemaah)
-- ==============================================================================
DROP TABLE IF EXISTS public.visas CASCADE;

CREATE TABLE public.visas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    jamaah_id UUID NOT NULL UNIQUE REFERENCES public.jamaah(id) ON DELETE CASCADE, -- 1-to-1 dengan Jamaah
    visa_number TEXT DEFAULT NULL,
    status public.visa_status NOT NULL DEFAULT 'not_submitted'::public.visa_status,
    issued_date DATE DEFAULT NULL,
    expiry_date DATE DEFAULT NULL, -- Masa berlaku visa
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Indexing Visas
CREATE INDEX idx_visas_jamaah_id ON public.visas(jamaah_id);
CREATE INDEX idx_visas_status ON public.visas(status);
CREATE INDEX idx_visas_deleted_at ON public.visas(deleted_at);


-- ==============================================================================
-- 5. ARTICLES (Konten & Blog)
-- ==============================================================================
DROP TABLE IF EXISTS public.articles CASCADE;

CREATE TABLE public.articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL,
    cover_image_url TEXT DEFAULT NULL,
    author_name TEXT DEFAULT NULL,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    published_at TIMESTAMPTZ DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Indexing Articles
CREATE INDEX idx_articles_slug ON public.articles(slug);
CREATE INDEX idx_articles_is_published ON public.articles(is_published);
CREATE INDEX idx_articles_deleted_at ON public.articles(deleted_at);


-- ==============================================================================
-- 6. AUDIT LOGS (Catatan Aktivitas Sistem)
-- ==============================================================================
DROP TABLE IF EXISTS public.audit_logs CASCADE;

CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name TEXT NOT NULL,
    action TEXT NOT NULL, -- 'INSERT', 'UPDATE', 'DELETE'
    record_id TEXT DEFAULT NULL,
    old_data JSONB DEFAULT NULL,
    new_data JSONB DEFAULT NULL,
    user_id UUID DEFAULT NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
    ip_address TEXT DEFAULT NULL,
    user_agent TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexing Audit Logs
CREATE INDEX idx_audit_logs_table_record ON public.audit_logs(table_name, record_id);
CREATE INDEX idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- Refresh Schema Cache
NOTIFY pgrst, 'reload schema';