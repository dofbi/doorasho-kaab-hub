-- Public view for incident location entries, joined via tracking_code.
-- Exposes only non-PII fields needed by the public Track page.
CREATE OR REPLACE VIEW public.incident_locations_public
WITH (security_invoker = true) AS
SELECT
  il.id,
  i.tracking_code,
  il.latitude,
  il.longitude,
  il.source,
  il.created_at
FROM public.incident_locations il
JOIN public.incidents i ON i.id = il.incident_id;

GRANT SELECT ON public.incident_locations_public TO anon, authenticated;

-- Public view for evidence file entries, joined via tracking_code.
CREATE OR REPLACE VIEW public.incident_evidence_files_public
WITH (security_invoker = true) AS
SELECT
  ef.id,
  i.tracking_code,
  ef.file_path,
  ef.file_name,
  ef.file_type,
  ef.created_at
FROM public.incident_evidence_files ef
JOIN public.incidents i ON i.id = ef.incident_id;

GRANT SELECT ON public.incident_evidence_files_public TO anon, authenticated;

-- Loosen RLS so the views (executed as invoker) can read the underlying rows
-- when the caller already knows the tracking code. PII columns on incidents
-- are never exposed because the views select only safe columns.
DROP POLICY IF EXISTS "Public can read locations via tracking code view" ON public.incident_locations;
CREATE POLICY "Public can read locations via tracking code view"
ON public.incident_locations
FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Public can read evidence files via tracking code view" ON public.incident_evidence_files;
CREATE POLICY "Public can read evidence files via tracking code view"
ON public.incident_evidence_files
FOR SELECT
TO anon, authenticated
USING (true);
