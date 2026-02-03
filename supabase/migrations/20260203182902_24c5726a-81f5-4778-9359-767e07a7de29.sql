-- Add district column to incidents table for storing the Region text input value
ALTER TABLE public.incidents 
ADD COLUMN IF NOT EXISTS district text;

-- Also update the incidents_public view to include the district column
DROP VIEW IF EXISTS public.incidents_public;

CREATE VIEW public.incidents_public AS
SELECT 
  id,
  tracking_code,
  incident_type,
  title,
  description,
  location,
  city,
  region,
  district,
  latitude,
  longitude,
  incident_date,
  incident_time,
  status,
  is_anonymous,
  evidence_files,
  resolution,
  created_at,
  updated_at
FROM public.incidents;