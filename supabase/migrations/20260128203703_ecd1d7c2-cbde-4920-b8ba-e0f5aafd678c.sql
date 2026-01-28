-- Drop the existing view with security_invoker=on
DROP VIEW IF EXISTS public.incidents_public;

-- Recreate the view with security_invoker=off (SECURITY DEFINER behavior)
-- This allows public users to query through the view while RLS protects direct table access
CREATE VIEW public.incidents_public AS
SELECT 
  id,
  tracking_code,
  incident_type,
  title,
  description,
  location,
  region,
  latitude,
  longitude,
  incident_date,
  incident_time,
  status,
  resolution,
  evidence_files,
  is_anonymous,
  created_at,
  updated_at
  -- Explicitly EXCLUDES: reporter_name, reporter_email, reporter_phone, assigned_to, priority
FROM public.incidents;

-- Re-grant SELECT on the view to authenticated and anon users
GRANT SELECT ON public.incidents_public TO anon, authenticated;