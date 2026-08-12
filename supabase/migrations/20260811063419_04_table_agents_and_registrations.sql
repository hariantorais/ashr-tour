-- Agents
CREATE TABLE public.agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL UNIQUE,
    agent_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Registrations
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

-- Trigger Quota Restore
CREATE OR REPLACE FUNCTION public.handle_registration_quota_restore()
RETURNS TRIGGER AS $$
DECLARE
  v_pax_count INT;
  v_schedule_id UUID;
BEGIN
  IF (TG_OP = 'UPDATE') THEN
    IF (OLD.deleted_at IS NULL AND NEW.deleted_at IS NOT NULL) THEN
      v_schedule_id := NEW.schedule_id;
      
      SELECT COUNT(*) INTO v_pax_count
      FROM jamaah
      WHERE registration_id = NEW.id AND deleted_at IS NULL;

      IF v_pax_count = 0 THEN v_pax_count := 1; END IF;

      UPDATE schedules
      SET remaining_quota = LEAST(quota, remaining_quota + v_pax_count)
      WHERE id = v_schedule_id;
    END IF;
    RETURN NEW;

  ELSIF (TG_OP = 'DELETE') THEN
    v_schedule_id := OLD.schedule_id;
    
    SELECT COUNT(*) INTO v_pax_count
    FROM jamaah WHERE registration_id = OLD.id;

    IF v_pax_count = 0 THEN v_pax_count := 1; END IF;

    UPDATE schedules
    SET remaining_quota = LEAST(quota, remaining_quota + v_pax_count)
    WHERE id = v_schedule_id;
    
    RETURN OLD;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_restore_quota_on_registration_delete ON public.registrations;

CREATE TRIGGER tr_restore_quota_on_registration_delete
AFTER UPDATE OR DELETE ON public.registrations
FOR EACH ROW
EXECUTE FUNCTION public.handle_registration_quota_restore();