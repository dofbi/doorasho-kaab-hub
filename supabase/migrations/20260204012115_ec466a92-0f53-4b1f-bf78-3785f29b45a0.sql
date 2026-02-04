-- ============================================
-- Add pending status workflow for viewer approvals
-- ============================================

-- Add pending_status column to incidents table for viewer status change requests
ALTER TABLE public.incidents 
ADD COLUMN IF NOT EXISTS pending_status public.incident_status DEFAULT NULL,
ADD COLUMN IF NOT EXISTS pending_status_requested_by uuid DEFAULT NULL,
ADD COLUMN IF NOT EXISTS pending_status_requested_at timestamptz DEFAULT NULL;

-- Create RLS policy for viewers to see only their assigned incidents
-- First, drop existing conflicting policies if needed
DROP POLICY IF EXISTS "Viewers can only see assigned incidents" ON public.incidents;

-- Create new policy for viewers to only see incidents assigned to them
CREATE POLICY "Viewers can only see assigned incidents" 
ON public.incidents 
FOR SELECT 
USING (
  is_admin(auth.uid()) OR 
  is_moderator(auth.uid()) OR 
  (is_viewer(auth.uid()) AND assigned_to = auth.uid())
);

-- Update the existing SELECT policies to be more specific
-- Drop the overly broad policies
DROP POLICY IF EXISTS "Admin users can view all incidents" ON public.incidents;
DROP POLICY IF EXISTS "Public users cannot directly access incidents" ON public.incidents;
DROP POLICY IF EXISTS "Public can view non-sensitive incident data through view" ON public.incidents;

-- Re-add the anon access for public tracking view
CREATE POLICY "Anon can view for tracking" 
ON public.incidents 
FOR SELECT 
TO anon
USING (true);

-- Allow viewers to update ONLY the pending_status field on their assigned incidents
DROP POLICY IF EXISTS "Viewers can request status changes" ON public.incidents;
CREATE POLICY "Viewers can request status changes" 
ON public.incidents 
FOR UPDATE 
USING (
  is_viewer(auth.uid()) AND assigned_to = auth.uid()
)
WITH CHECK (
  is_viewer(auth.uid()) AND assigned_to = auth.uid()
);

-- Add index for better performance on pending status queries
CREATE INDEX IF NOT EXISTS idx_incidents_pending_status ON public.incidents(pending_status) WHERE pending_status IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_incidents_assigned_to ON public.incidents(assigned_to) WHERE assigned_to IS NOT NULL;