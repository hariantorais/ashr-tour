-- ==============================================================================
-- 1. TABEL JAMAAH (Sederhana, Fleksibel, & Lengkap Kolom Hashing)
-- ==============================================================================

-- Hapus tabel lama jika ingin reset bersih (Hati-hati: Data akan terhapus)
DROP TABLE IF EXISTS public.emergency_contacts CASCADE;
DROP TABLE IF EXISTS public.jamaah CASCADE;

CREATE TABLE public.jamaah (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Made Nullable: Jamaah bisa dibuat secara mandiri tanpa terikat pendaftaran
    registration_id UUID DEFAULT NULL REFERENCES public.registrations(id) ON DELETE SET NULL,
    
    -- Identitas Dasar
    full_name TEXT NOT NULL,
    gender VARCHAR(1) NOT NULL CHECK (gender IN ('L', 'P')),
    birth_date DATE NOT NULL,
    address TEXT DEFAULT NULL,
    
    -- Enkripsi Data Sensitif
    nik_encrypted TEXT NOT NULL,
    phone_encrypted TEXT NOT NULL,
    email_encrypted TEXT DEFAULT NULL,
    passport_number_encrypted TEXT DEFAULT NULL,
    passport_expiry DATE DEFAULT NULL,
    
    -- 🔑 KOLOM HASHING HMAC SHA-256 (Mencegah error PostgREST / Schema Cache & Mempercepat Search)
    nik_hash TEXT NOT NULL,
    phone_hash TEXT DEFAULT NULL,
    passport_hash TEXT DEFAULT NULL,
    
    -- Kontak Darurat Inline (Menggantikan tabel terpisah agar query sederhana)
    emergency_contact TEXT DEFAULT NULL,
    emergency_phone TEXT DEFAULT NULL,
    relationship TEXT DEFAULT NULL,
    
    -- Dokumen Berkas (URL Storage)
    ktp_file_url TEXT DEFAULT NULL,
    kartu_keluarga_file_url TEXT DEFAULT NULL,
    passport_file_url TEXT DEFAULT NULL,
    photo_file_url TEXT DEFAULT NULL,
    
    -- Timestamps & Soft Delete
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- ==============================================================================
-- 2. INDEXING UNTUK OPTIMASI QUERY HASH & SOFT DELETE
-- ==============================================================================

CREATE INDEX IF NOT EXISTS idx_jamaah_nik_hash ON public.jamaah(nik_hash);
CREATE INDEX IF NOT EXISTS idx_jamaah_phone_hash ON public.jamaah(phone_hash);
CREATE INDEX IF NOT EXISTS idx_jamaah_passport_hash ON public.jamaah(passport_hash);
CREATE INDEX IF NOT EXISTS idx_jamaah_registration_id ON public.jamaah(registration_id);
CREATE INDEX IF NOT EXISTS idx_jamaah_deleted_at ON public.jamaah(deleted_at);

-- ==============================================================================
-- 3. REFRESH SCHEMA CACHE POSTGREST
-- ==============================================================================

NOTIFY pgrst, 'reload schema';