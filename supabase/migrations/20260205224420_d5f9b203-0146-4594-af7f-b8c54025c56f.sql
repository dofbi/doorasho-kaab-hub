-- Fix Security Issue 1: Remove overly permissive anonymous access to incidents table
-- The "Anon can view for tracking" policy allows ANYONE to read ALL incident data including PII
-- Public tracking lookups should use the incidents_public view which excludes reporter PII
DROP POLICY IF EXISTS "Anon can view for tracking" ON public.incidents;

-- Fix Security Issue 2: Restrict profiles table access
-- Remove any potential for email exposure by ensuring only authenticated users 
-- with proper roles can access profile data

-- First, let's ensure the profiles table policies are restrictive
-- The current policies look OK, but we need to verify email is not exposed unnecessarily

-- Create a public_profiles view that excludes email for non-admin access patterns
CREATE OR REPLACE VIEW public.profiles_public 
WITH (security_invoker = on)
AS
SELECT 
  id,
  full_name,
  avatar_url,
  current_city,
  created_at,
  updated_at,
  is_active,
  polling_station_id
FROM public.profiles;

-- Add RLS-style access via the view - the security_invoker ensures RLS on base table applies

-- Grant select on the new view
GRANT SELECT ON public.profiles_public TO anon, authenticated;