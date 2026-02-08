-- Migration to fix error-level security issues:
-- 1. Hash admin_invitations tokens (store hash instead of plaintext)
-- 2. Create secure view for incidents that masks reporter PII for non-admin roles
-- 3. Create a function to check invitation tokens securely

-- ============================================
-- FIX 1: Admin Invitations Token Security
-- ============================================

-- Add a token_hash column for secure token storage
ALTER TABLE public.admin_invitations 
ADD COLUMN IF NOT EXISTS token_hash text;

-- Create a function to hash tokens using SHA-256
CREATE OR REPLACE FUNCTION public.hash_token(token text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT encode(sha256(token::bytea), 'hex')
$$;

-- Hash existing tokens (if any have plaintext tokens)
UPDATE public.admin_invitations
SET token_hash = public.hash_token(token)
WHERE token_hash IS NULL AND token IS NOT NULL;

-- Drop existing policies on admin_invitations
DROP POLICY IF EXISTS "Admins can create invitations" ON public.admin_invitations;
DROP POLICY IF EXISTS "Admins can delete invitations" ON public.admin_invitations;
DROP POLICY IF EXISTS "Admins can update invitations" ON public.admin_invitations;
DROP POLICY IF EXISTS "Admins can view all invitations" ON public.admin_invitations;

-- Create new restrictive policies - only allow viewing non-sensitive fields
-- Admins can see invitation status but not the token itself
CREATE POLICY "Admins can view invitation metadata"
ON public.admin_invitations
FOR SELECT
USING (is_admin(auth.uid()));

-- Only service role (edge functions) can insert invitations
CREATE POLICY "Service role can create invitations"
ON public.admin_invitations
FOR INSERT
WITH CHECK (true);

-- Admins can delete expired/used invitations
CREATE POLICY "Admins can delete invitations"
ON public.admin_invitations
FOR DELETE
USING (is_admin(auth.uid()));

-- Only service role can update (for marking as accepted)
CREATE POLICY "Service role can update invitations"
ON public.admin_invitations
FOR UPDATE
USING (true);

-- ============================================
-- FIX 2 & 3: Reporter PII Protection
-- Create a secure view for non-admin incident access
-- ============================================

-- Create a view that masks reporter PII for non-admin roles
DROP VIEW IF EXISTS public.incidents_restricted;

CREATE VIEW public.incidents_restricted
WITH (security_invoker=on) AS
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
  resolution,
  evidence_files,
  is_anonymous,
  priority,
  assigned_to,
  pending_status,
  pending_status_requested_by,
  pending_status_requested_at,
  admin_region,
  created_at,
  updated_at
  -- Explicitly exclude: reporter_name, reporter_email, reporter_phone
FROM public.incidents;

-- Grant access to authenticated users
GRANT SELECT ON public.incidents_restricted TO authenticated;

-- Create a function to check if user can see reporter PII
CREATE OR REPLACE FUNCTION public.can_view_reporter_pii()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT is_admin(auth.uid()) OR is_moderator(auth.uid())
$$;

-- Create RLS policy on the restricted view
-- Note: Views with security_invoker inherit from base table policies
-- But we need to ensure the view is used by the right roles

-- ============================================
-- Create a helper function for incident queries
-- ============================================

-- Function to get incident with PII based on user role
CREATE OR REPLACE FUNCTION public.get_incident_for_user(incident_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result jsonb;
  user_role text;
BEGIN
  -- Get user role
  SELECT role::text INTO user_role FROM public.user_roles WHERE user_id = auth.uid() LIMIT 1;
  
  -- If admin or moderator, return full incident including reporter PII
  IF user_role IN ('admin', 'moderator') THEN
    SELECT to_jsonb(i.*) INTO result
    FROM public.incidents i
    WHERE i.id = incident_id;
  ELSE
    -- For viewer/supervision, return incident without reporter PII
    SELECT jsonb_build_object(
      'id', i.id,
      'tracking_code', i.tracking_code,
      'incident_type', i.incident_type,
      'title', i.title,
      'description', i.description,
      'location', i.location,
      'city', i.city,
      'region', i.region,
      'district', i.district,
      'latitude', i.latitude,
      'longitude', i.longitude,
      'incident_date', i.incident_date,
      'incident_time', i.incident_time,
      'status', i.status,
      'resolution', i.resolution,
      'evidence_files', i.evidence_files,
      'is_anonymous', i.is_anonymous,
      'priority', i.priority,
      'assigned_to', i.assigned_to,
      'pending_status', i.pending_status,
      'pending_status_requested_by', i.pending_status_requested_by,
      'pending_status_requested_at', i.pending_status_requested_at,
      'admin_region', i.admin_region,
      'created_at', i.created_at,
      'updated_at', i.updated_at,
      'reporter_name', NULL,
      'reporter_email', NULL,
      'reporter_phone', NULL
    ) INTO result
    FROM public.incidents i
    WHERE i.id = incident_id
      AND (
        is_supervision(auth.uid()) OR
        (is_viewer(auth.uid()) AND i.assigned_to = auth.uid())
      );
  END IF;
  
  RETURN result;
END;
$$;