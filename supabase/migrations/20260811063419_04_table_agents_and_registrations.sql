-- ==============================================================================
-- 1. AGENTS (Data Agen / Referral Partner)
-- ==============================================================================
DROP TABLE IF EXISTS public.agents CASCADE;

CREATE TABLE public.agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL UNIQUE,
    agent_name TEXT NOT NULL,
    phone_encrypted TEXT NOT NULL,
    phone_hash TEXT DEFAULT NULL,
    email TEXT DEFAULT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Indexing Agents
CREATE INDEX idx_agents_code ON public.agents(code);
CREATE INDEX idx_agents_phone_hash ON public.agents(phone_hash);
CREATE INDEX idx_agents_is_active ON public.agents(is_active);
CREATE INDEX idx_agents_deleted_at ON public.agents(deleted_at);


-- ==============================================================================
-- 2. REGISTRATIONS (Transaksi Pendaftaran Paket)
-- ==============================================================================
DROP TABLE IF EXISTS public.registrations CASCADE;

CREATE TABLE public.registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_number TEXT NOT NULL UNIQUE,
    schedule_id UUID NOT NULL REFERENCES public.schedules(id) ON DELETE RESTRICT,
    user_id UUID DEFAULT NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
    agent_id UUID DEFAULT NULL REFERENCES public.agents(id) ON DELETE SET NULL,
    room_type public.room_type NOT NULL DEFAULT 'quad'::public.room_type,
    total_amount NUMERIC(14, 2) NOT NULL CHECK (total_amount >= 0),
    payment_status public.payment_status NOT NULL DEFAULT 'unpaid'::public.payment_status,
    status public.registration_status NOT NULL DEFAULT 'pending'::public.registration_status,
    notes TEXT DEFAULT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Indexing Registrations
CREATE INDEX idx_registrations_schedule_id ON public.registrations(schedule_id);
CREATE INDEX idx_registrations_user_id ON public.registrations(user_id);
CREATE INDEX idx_registrations_agent_id ON public.registrations(agent_id);
CREATE INDEX idx_registrations_status ON public.registrations(status);
CREATE INDEX idx_registrations_deleted_at ON public.registrations(deleted_at);


-- ==============================================================================
-- 3. TRIGGER FUNCTION: RESTORE QUOTA (Soft Delete, Hard Delete, & Cancelled Status)
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.handle_registration_quota_restore()
RETURNS TRIGGER AS $$
DECLARE
    v_pax_count INT;
    v_schedule_id UUID;
    v_should_restore BOOLEAN := FALSE;
BEGIN
    -- A. Tentukan apakah Quota perlu dikembalikan
    IF (TG_OP = 'UPDATE') THEN
        -- Kasus 1: Soft Delete (deleted_at berubah dari NULL ke NOT NULL)
        IF (OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL) THEN
            v_should_restore := TRUE;
            v_schedule_id := NEW.schedule_id;
        -- Kasus 2: Status berubah menjadi CANCELLED/EXPIRED (tanpa di-soft delete)
        ELSIF (OLD.status NOT IN ('cancelled'::public.registration_status, 'expired'::public.registration_status) 
               AND NEW.status IN ('cancelled'::public.registration_status, 'expired'::public.registration_status)) THEN
            v_should_restore := TRUE;
            v_schedule_id := NEW.schedule_id;
        END IF;

    ELSIF (TG_OP = 'DELETE') THEN
        -- Kasus 3: Hard Delete dari Database
        v_should_restore := TRUE;
        v_schedule_id := OLD.schedule_id;
    END IF;

    -- B. Eksekusi Pengembalian Kuota
    IF v_should_restore THEN
        -- Hitung jumlah jemaah terkait (abaikan filter deleted_at jemaah agar hitungan pax asli tidak hilang)
        SELECT COUNT(*) INTO v_pax_count
        FROM public.jamaah
        WHERE registration_id = COALESCE(NEW.id, OLD.id);

        -- Fallback minimal 1 pax jika jemaah belum diinput
        IF v_pax_count IS NULL OR v_pax_count = 0 THEN 
            v_pax_count := 1; 
        END IF;

        -- Update sisa kuota jadwal penerbangan (maksimal sebatas quota awal)
        UPDATE public.schedules
        SET remaining_quota = LEAST(quota, remaining_quota + v_pax_count),
            updated_at = NOW()
        WHERE id = v_schedule_id;
    END IF;

    IF (TG_OP = 'DELETE') THEN
        RETURN OLD;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Re-attach Trigger
DROP TRIGGER IF EXISTS tr_restore_quota_on_registration_delete ON public.registrations;

CREATE TRIGGER tr_restore_quota_on_registration_delete
AFTER UPDATE OR DELETE ON public.registrations
FOR EACH ROW
EXECUTE FUNCTION public.handle_registration_quota_restore();

-- Refresh Schema Cache
NOTIFY pgrst, 'reload schema';