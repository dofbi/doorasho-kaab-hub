
-- 1. incident_evidence_files
CREATE TABLE public.incident_evidence_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid NOT NULL REFERENCES public.incidents(id) ON DELETE CASCADE,
  file_path text NOT NULL,
  file_name text,
  file_type text,
  uploaded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_incident_evidence_files_incident_id ON public.incident_evidence_files(incident_id);
ALTER TABLE public.incident_evidence_files ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View evidence files by incident access"
ON public.incident_evidence_files FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.incidents i
    WHERE i.id = incident_evidence_files.incident_id
      AND (
        is_admin(auth.uid())
        OR is_supervision(auth.uid())
        OR (is_moderator(auth.uid()) AND get_user_region(auth.uid()) IS NOT NULL AND i.region = get_user_region(auth.uid()))
        OR (is_viewer(auth.uid()) AND i.assigned_to = auth.uid())
      )
  )
);

CREATE POLICY "Anyone can insert evidence files"
ON public.incident_evidence_files FOR INSERT
WITH CHECK (true);

CREATE POLICY "Admins can update evidence files"
ON public.incident_evidence_files FOR UPDATE
USING (is_admin(auth.uid()));

CREATE POLICY "Admins can delete evidence files"
ON public.incident_evidence_files FOR DELETE
USING (is_admin(auth.uid()));

-- 2. incident_locations
CREATE TABLE public.incident_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id uuid NOT NULL REFERENCES public.incidents(id) ON DELETE CASCADE,
  latitude numeric NOT NULL,
  longitude numeric NOT NULL,
  source text NOT NULL DEFAULT 'reporter',
  captured_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_incident_locations_incident_id ON public.incident_locations(incident_id);
CREATE INDEX idx_incident_locations_incident_created ON public.incident_locations(incident_id, created_at DESC);
ALTER TABLE public.incident_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "View incident locations by incident access"
ON public.incident_locations FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.incidents i
    WHERE i.id = incident_locations.incident_id
      AND (
        is_admin(auth.uid())
        OR is_supervision(auth.uid())
        OR (is_moderator(auth.uid()) AND get_user_region(auth.uid()) IS NOT NULL AND i.region = get_user_region(auth.uid()))
        OR (is_viewer(auth.uid()) AND i.assigned_to = auth.uid())
      )
  )
);

CREATE POLICY "Anyone can insert incident locations"
ON public.incident_locations FOR INSERT
WITH CHECK (true);

CREATE POLICY "Admins and moderators can update incident locations"
ON public.incident_locations FOR UPDATE
USING (
  is_admin(auth.uid())
  OR (is_moderator(auth.uid()) AND EXISTS (
    SELECT 1 FROM public.incidents i
    WHERE i.id = incident_locations.incident_id
      AND get_user_region(auth.uid()) IS NOT NULL
      AND i.region = get_user_region(auth.uid())
  ))
);

CREATE POLICY "Admins can delete incident locations"
ON public.incident_locations FOR DELETE
USING (is_admin(auth.uid()));

-- 3. Backfill evidence files
INSERT INTO public.incident_evidence_files (incident_id, file_path, file_name, file_type, created_at)
SELECT i.id,
       fp AS file_path,
       split_part(fp, '/', array_length(string_to_array(fp, '/'), 1)) AS file_name,
       NULLIF(regexp_replace(fp, '^.*\.', ''), fp) AS file_type,
       i.created_at
FROM public.incidents i, unnest(i.evidence_files) AS fp
WHERE i.evidence_files IS NOT NULL AND array_length(i.evidence_files, 1) > 0;

-- 4. Backfill locations
INSERT INTO public.incident_locations (incident_id, latitude, longitude, source, created_at)
SELECT id, latitude, longitude, 'reporter', created_at
FROM public.incidents
WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

-- 5. Sync triggers — keep incidents cache columns in sync with child tables

CREATE OR REPLACE FUNCTION public.sync_incident_evidence_files_cache()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE public.incidents
    SET evidence_files = COALESCE(evidence_files, ARRAY[]::text[]) || ARRAY[NEW.file_path]
    WHERE id = NEW.incident_id;
    RETURN NEW;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE public.incidents
    SET evidence_files = array_remove(evidence_files, OLD.file_path)
    WHERE id = OLD.incident_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$;

CREATE TRIGGER trg_sync_incident_evidence_files_cache
AFTER INSERT OR DELETE ON public.incident_evidence_files
FOR EACH ROW EXECUTE FUNCTION public.sync_incident_evidence_files_cache();

CREATE OR REPLACE FUNCTION public.sync_incident_location_cache()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Update incidents.lat/lng to the most-recent location for this incident
  UPDATE public.incidents i
  SET latitude = l.latitude, longitude = l.longitude
  FROM (
    SELECT latitude, longitude
    FROM public.incident_locations
    WHERE incident_id = NEW.incident_id
    ORDER BY created_at DESC
    LIMIT 1
  ) l
  WHERE i.id = NEW.incident_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_sync_incident_location_cache
AFTER INSERT OR UPDATE ON public.incident_locations
FOR EACH ROW EXECUTE FUNCTION public.sync_incident_location_cache();
