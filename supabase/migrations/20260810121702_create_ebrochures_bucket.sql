-- 1. Buat Bucket 'ebrochures' jika belum ada
INSERT INTO storage.buckets (id, name, public)
VALUES ('ebrochures', 'ebrochures', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Policy: Read Access untuk Publik
DROP POLICY IF EXISTS "Public Read Access for Ebrochures" ON storage.objects;
DROP POLICY IF EXISTS "Public Read Access" ON storage.objects;

CREATE POLICY "Public Read Access for Ebrochures"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'ebrochures');

-- 3. Policy: Insert/Upload Access untuk Authenticated Users
DROP POLICY IF EXISTS "Authenticated Insert Access for Ebrochures" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Insert Access" ON storage.objects;

CREATE POLICY "Authenticated Insert Access for Ebrochures"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'ebrochures');