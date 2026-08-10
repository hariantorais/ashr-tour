-- 1. Hapus kolom ebrochure_url dari tabel packages
ALTER TABLE public.packages 
DROP COLUMN IF EXISTS ebrochure_url;

-- 2. Tambahkan kolom ebrochure_url ke tabel schedules
ALTER TABLE public.schedules 
ADD COLUMN IF NOT EXISTS ebrochure_url TEXT NULL;