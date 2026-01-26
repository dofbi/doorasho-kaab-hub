-- Fix Issue 1: Profiles table - Remove any policy that allows broad access
-- The current policies are actually correct (only owner + admin users can view)
-- But let's verify and ensure the policies are tight

-- Fix Issue 2: Incidents table - Create a public view that hides reporter PII
-- and fix the overly permissive SELECT policy

-- First, drop the overly permissive policy that exposes all data
DROP POLICY IF EXISTS "Anyone can view incidents by tracking code" ON public.incidents;

-- Create a new, more restrictive policy that denies direct public access
-- Public users should only access incidents through the view
CREATE POLICY "Public users cannot directly access incidents"
ON public.incidents
FOR SELECT
USING (is_admin_user(auth.uid()));

-- Create a public view that excludes sensitive reporter information
-- This view is safe for public access via tracking code
CREATE VIEW public.incidents_public
WITH (security_invoker=on) AS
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

-- Grant SELECT on the view to authenticated and anon users
GRANT SELECT ON public.incidents_public TO anon, authenticated;

-- Fix Issue 3: Evidence storage - Restrict SELECT to admin users only
-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Anyone can view evidence files" ON storage.objects;

-- Create admin-only view policy for evidence
CREATE POLICY "Only admin users can view evidence files"
ON storage.objects
FOR SELECT
USING (bucket_id = 'evidence' AND is_admin_user(auth.uid()));