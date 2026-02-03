-- Fix Security Definer View issue for incidents_public
-- Recreate the view with security_invoker=on to follow Supabase security best practices

-- Drop the existing view
DROP VIEW IF EXISTS public.incidents_public;

-- Recreate with security_invoker=on
-- This ensures the view runs with the caller's permissions, not the creator's
CREATE VIEW public.incidents_public
WITH (security_invoker=on) AS
SELECT 
  id, 
  tracking_code, 
  incident_type, 
  title, 
  description,
  location, 
  city,
  district,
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
FROM public.incidents;

-- Grant SELECT permissions to allow public access through the view
GRANT SELECT ON public.incidents_public TO anon, authenticated;

-- Add a specific RLS policy to allow public SELECT access to non-sensitive incident data
-- This policy works WITH the security_invoker view to allow anonymous tracking lookups
-- The view itself already excludes sensitive fields (reporter_name, reporter_email, reporter_phone, assigned_to, priority, admin_region)
CREATE POLICY "Public can view non-sensitive incident data through view" 
ON public.incidents 
FOR SELECT 
TO anon
USING (true);

-- The existing admin policies remain in place for authenticated admin access