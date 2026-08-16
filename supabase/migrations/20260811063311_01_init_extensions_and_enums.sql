-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Enums
CREATE TYPE public.payment_status AS ENUM ('unpaid', 'dp_paid', 'fully_paid', 'refunded');
CREATE TYPE public.registration_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled', 'expired');
CREATE TYPE public.room_type AS ENUM ('quad', 'triple', 'double');
CREATE TYPE public.user_role AS ENUM ('super_admin', 'admin', 'operator', 'viewer');
CREATE TYPE public.visa_status AS ENUM ('not_submitted', 'process', 'approved', 'rejected');