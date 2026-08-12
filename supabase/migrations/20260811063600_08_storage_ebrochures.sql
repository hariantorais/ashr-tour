INSERT INTO storage.buckets (id, name, public)
VALUES ('ebrochures', 'ebrochures', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public Read Access for Ebrochures" ON storage.objects;
CREATE POLICY "Public Read Access for Ebrochures"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'ebrochures');

DROP POLICY IF EXISTS "Authenticated Insert Access for Ebrochures" ON storage.objects;
CREATE POLICY "Authenticated Insert Access for Ebrochures"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'ebrochures');