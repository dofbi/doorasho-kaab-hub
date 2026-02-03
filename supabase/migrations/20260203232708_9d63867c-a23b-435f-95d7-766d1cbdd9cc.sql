-- Add is_active column to profiles table for user activation/deactivation
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true;

-- Update existing profiles to be active by default
UPDATE public.profiles SET is_active = true WHERE is_active IS NULL;

-- Add RLS policy for admins to update is_active status
CREATE POLICY "Admins can update any profile is_active status"
ON public.profiles
FOR UPDATE
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));