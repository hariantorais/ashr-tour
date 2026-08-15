-- -- Active extensions
-- CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA extensions;

-- DO $$
-- DECLARE
--   -- 1. Primary Entities
--   agent_id            UUID := gen_random_uuid();
--   package_id          UUID := gen_random_uuid();
--   schedule_id         UUID := gen_random_uuid();
--   hotel_makkah_id     UUID := gen_random_uuid();
--   hotel_madinah_id    UUID := gen_random_uuid();
--   flight_id           UUID := gen_random_uuid();
--   group_id            UUID := gen_random_uuid();
  
--   -- 2. Operational Entities
--   registration_id     UUID := gen_random_uuid();
--   jamaah_entity_id    UUID := gen_random_uuid();
--   manasik_session_id  UUID := gen_random_uuid();
  
--   -- Dummy User ID (untuk menyambungkan relasi tanpa membuat user di auth.users)
--   dummy_user_id       UUID := gen_random_uuid();

-- BEGIN

--   -- ==========================================
--   -- 1. SEED AGENTS
--   -- ==========================================
--   INSERT INTO public.agents (id, agent_name, code, phone, created_at, updated_at) VALUES
--     (agent_id, 'Barokah Travel Agent', 'AGT-001', '081300001111', NOW(), NOW());


--   -- ==========================================
--   -- 2. SEED ARTICLES
--   -- ==========================================
--   INSERT INTO public.articles (id, title, slug, category, excerpt, content, author_name, is_published, published_at, created_at, updated_at) VALUES
--     (gen_random_uuid(), 'Panduan Lengkap Syarat & Tata Cara Umroh', 'panduan-lengkap-umroh', 'Panduan', 'Artikel ringkas panduan ibadah umroh sesuai sunnah.', '<p>Isi rincian tata cara umroh...</p>', 'Ustadz Ahmad', TRUE, NOW(), NOW(), NOW());


--   -- ==========================================
--   -- 3. SEED PACKAGES & SCHEDULES
--   -- ==========================================
--   INSERT INTO public.packages (id, title, slug, category, duration_days, base_price, description, created_at, updated_at) VALUES
--     (package_id, 'Umroh Reguler Bintang 5', 'umroh-reguler-b5', 'Reguler', 9, 32000000, 'Paket umroh hemat fasilitas bintang 5.', NOW(), NOW());

--   INSERT INTO public.schedules (id, package_id, departure_date, return_date, quota, remaining_quota, price_quad, price_triple, price_double, created_at, updated_at) VALUES
--     (schedule_id, package_id, '2026-10-15', '2026-10-24', 45, 40, 32000000, 34000000, 37000000, NOW(), NOW());


--   -- ==========================================
--   -- 4. SEED ITINERARIES
--   -- ==========================================
--   INSERT INTO public.itineraries (id, schedule_id, day_number, title, description, location, created_at, updated_at) VALUES
--     (gen_random_uuid(), schedule_id, 1, 'Keberangkatan Jakarta -> Jeddah', 'Berkumpul di Bandara Soekarno-Hatta dan terbang ke Jeddah.', 'Bandara CGK', NOW(), NOW()),
--     (gen_random_uuid(), schedule_id, 2, 'Pelaksanaan Umroh Pertama', 'Mengambil miqat di Yalamlam, transfer ke Mekkah & Tawaf/Sai.', 'Mekkah', NOW(), NOW());


--   -- ==========================================
--   -- 5. SEED HOTELS & FLIGHTS
--   -- ==========================================
--   INSERT INTO public.hotels (id, name, city, star_rating, distance_meters, created_at, updated_at) VALUES
--     (hotel_makkah_id, 'Pullman Zamzam Makkah', 'Makkah', 5, 50, NOW(), NOW()),
--     (hotel_madinah_id, 'Frontel Al Harithia', 'Madinah', 5, 100, NOW(), NOW());

--   INSERT INTO public.flights (id, airline_name, flight_number, departure_airport, arrival_airport, created_at, updated_at) VALUES
--     (flight_id, 'Saudia Airlines', 'SV-819', 'CGK', 'JED', NOW(), NOW());


--   -- ==========================================
--   -- 6. SEED GROUPS
--   -- ==========================================
--   INSERT INTO public.groups (id, schedule_id, group_name, leader_name, guide_name, max_capacity, current_members, flight_id, hotel_makkah_id, hotel_madinah_id, status, created_at, updated_at) VALUES
--     (group_id, schedule_id, 'Rombongan Bus A - Oktober', 'Muthawif Abdul', 'Ustadz Hassan', 45, 1, flight_id, hotel_makkah_id, hotel_madinah_id, 'active', NOW(), NOW());


--   -- ==========================================
--   -- 7. SEED REGISTRATIONS & PAYMENTS
--   -- ==========================================
--   INSERT INTO public.registrations (id, registration_number, user_id, schedule_id, agent_id, room_type, total_amount, status, payment_status, created_at, updated_at) VALUES
--     (registration_id, 'REG-202610-001', NULL, schedule_id, agent_id, 'quad', 32000000, 'approved', 'dp_paid', NOW(), NOW());

--   INSERT INTO public.payments (id, registration_id, payment_type, payment_method, amount, status, paid_at, verified_at, verified_by, created_at, updated_at) VALUES
--     (gen_random_uuid(), registration_id, 'dp', 'bank_transfer', 10000000, 'verified', NOW(), NOW(), NULL, NOW(), NOW());

--   INSERT INTO public.referrals (id, registration_id, agent_id, commission_amount, created_at, updated_at) VALUES
--     (gen_random_uuid(), registration_id, agent_id, 1000000, NOW(), NOW());


--   -- ==========================================
--   -- 8. SEED JAMAAH, EMERGENCY CONTACTS, & GROUP MEMBERS
--   -- ==========================================
--   INSERT INTO public.jamaah (id, registration_id, full_name, gender, birth_date, nik_encrypted, phone_encrypted, email_encrypted, address, created_at, updated_at) VALUES
--     (jamaah_entity_id, registration_id, 'Ahmad Abdullah', 'L', '1990-05-20', 'enc_nik_3171000011', 'enc_phone_0857123', 'enc_email_jamaah', 'Jl. Merdeka No. 123, Jakarta', NOW(), NOW());

--   INSERT INTO public.emergency_contacts (id, jamaah_id, contact_name, relationship, phone_number, created_at, updated_at) VALUES
--     (gen_random_uuid(), jamaah_entity_id, 'Siti Aminah', 'Istri', '081299998888', NOW(), NOW());

--   INSERT INTO public.group_jamaah (id, group_id, jamaah_id, created_at) VALUES
--     (gen_random_uuid(), group_id, jamaah_entity_id, NOW());

--   INSERT INTO public.room_allocations (id, group_id, jamaah_id, room_number, room_type, created_at, updated_at) VALUES
--     (gen_random_uuid(), group_id, jamaah_entity_id, '1002', 'quad', NOW(), NOW());

--   INSERT INTO public.visas (id, jamaah_id, visa_number, status, issued_date, created_at, updated_at) VALUES
--     (gen_random_uuid(), jamaah_entity_id, 'V-8829102', 'approved', '2026-09-01', NOW(), NOW());


--   -- ==========================================
--   -- 9. SEED MANASIK SESSIONS & ATTENDANCE
--   -- ==========================================
--   INSERT INTO public.manasik_sessions (id, schedule_id, title, session_date, location, instructor, created_at, updated_at) VALUES
--     (manasik_session_id, schedule_id, 'Manasik Teori & Praktik Tawaf', '2026-10-01 09:00:00+07', 'Asrama Haji Jakarta', 'KH. Zulkifli', NOW(), NOW());

--   INSERT INTO public.manasik_attendance (id, manasik_session_id, jamaah_id, attended, check_in_time, created_at, updated_at) VALUES
--     (gen_random_uuid(), manasik_session_id, jamaah_entity_id, TRUE, '2026-10-01 08:45:00+07', NOW(), NOW());

-- END $$;