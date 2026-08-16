-- ==============================================================================
-- 1. SETUP STORAGE BUCKETS (E-BROCHURES & JAMAAH DOCUMENTS)
-- ==============================================================================

-- A. Bucket E-Brochures (Public Bucket)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'ebrochures', 
  'ebrochures', 
  true, 
  10485760, -- 10 MB
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- B. Bucket Jamaah Documents (Private Bucket - KTP, Paspor, Pasfoto)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'jamaah-documents', 
  'jamaah-documents', 
  false, -- Private Bucket (Strict Signed URLs)
  5242880, -- 5 MB
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;


-- ==============================================================================
-- 2. CLEANUP OLD POLICIES (DATABASE TABLE & STORAGE OBJECTS)
-- ==============================================================================

-- Cleanup Policy Tabel public.jamaah
DROP POLICY IF EXISTS "Allow authenticated select for jamaah table" ON public.jamaah;
DROP POLICY IF EXISTS "Allow authenticated update for jamaah table" ON public.jamaah;

-- Cleanup Policy Storage Ebrochures
DROP POLICY IF EXISTS "Public Read Access for Ebrochures" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Insert Access for Ebrochures" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Update Access for Ebrochures" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Delete Access for Ebrochures" ON storage.objects;

-- Cleanup Policy Storage Jamaah Documents
DROP POLICY IF EXISTS "Authenticated Select Access for Jamaah Documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Insert Access for Jamaah Documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Update Access for Jamaah Documents" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Delete Access for Jamaah Documents" ON storage.objects;


-- ==============================================================================
-- 3. APPLY RLS POLICIES FOR DATABASE TABLE (public.jamaah)
-- ==============================================================================

ALTER TABLE public.jamaah ENABLE ROW LEVEL SECURITY;

-- A. Allow Authenticated User (Admin/Staff) Select Jamaah Data
CREATE POLICY "Allow authenticated select for jamaah table"
ON public.jamaah FOR SELECT 
TO authenticated 
USING (true);

-- B. Allow Authenticated User (Admin/Staff) Update Jamaah Data (Termasuk URL Dokumen)
CREATE POLICY "Allow authenticated update for jamaah table"
ON public.jamaah FOR UPDATE 
TO authenticated 
USING (true)
WITH CHECK (true);


-- ==============================================================================
-- 4. APPLY RLS POLICIES FOR STORAGE (storage.objects)
-- ==============================================================================

--- -----------------------------------------------------------------------------
--- BUCKET 1: E-BROCHURES (PUBLIC)
--- -----------------------------------------------------------------------------

CREATE POLICY "Public Read Access for Ebrochures"
ON storage.objects FOR SELECT 
TO public
USING (bucket_id = 'ebrochures');

CREATE POLICY "Authenticated Insert Access for Ebrochures"
ON storage.objects FOR INSERT 
TO authenticated
WITH CHECK (bucket_id = 'ebrochures');

CREATE POLICY "Authenticated Update Access for Ebrochures"
ON storage.objects FOR UPDATE 
TO authenticated
USING (bucket_id = 'ebrochures')
WITH CHECK (bucket_id = 'ebrochures');

CREATE POLICY "Authenticated Delete Access for Ebrochures"
ON storage.objects FOR DELETE 
TO authenticated
USING (bucket_id = 'ebrochures');

--- -----------------------------------------------------------------------------
--- BUCKET 2: JAMAAH DOCUMENTS (PRIVATE)
--- -----------------------------------------------------------------------------

CREATE POLICY "Authenticated Select Access for Jamaah Documents"
ON storage.objects FOR SELECT 
TO authenticated
USING (bucket_id = 'jamaah-documents');

CREATE POLICY "Authenticated Insert Access for Jamaah Documents"
ON storage.objects FOR INSERT 
TO authenticated
WITH CHECK (bucket_id = 'jamaah-documents');

CREATE POLICY "Authenticated Update Access for Jamaah Documents"
ON storage.objects FOR UPDATE 
TO authenticated
USING (bucket_id = 'jamaah-documents')
WITH CHECK (bucket_id = 'jamaah-documents');

CREATE POLICY "Authenticated Delete Access for Jamaah Documents"
ON storage.objects FOR DELETE 
TO authenticated
USING (bucket_id = 'jamaah-documents');


-- ==============================================================================
-- 5. REFRESH SCHEMA CACHE
-- ==============================================================================

NOTIFY pgrst, 'reload schema';