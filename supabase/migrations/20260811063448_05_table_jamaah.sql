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