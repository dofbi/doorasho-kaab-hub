-- Add city column to incidents table
ALTER TABLE public.incidents
ADD COLUMN city text;

-- Recreate the public view to include city
DROP VIEW IF EXISTS public.incidents_public;

CREATE VIEW public.incidents_public AS
SELECT 
  id, tracking_code, incident_type, title, description,
  location, city, region, latitude, longitude,
  incident_date, incident_time, status, resolution,
  evidence_files, is_anonymous, created_at, updated_at
FROM public.incidents;

GRANT SELECT ON public.incidents_public TO anon, authenticated;