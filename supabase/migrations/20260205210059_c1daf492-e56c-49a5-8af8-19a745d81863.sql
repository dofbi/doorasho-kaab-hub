-- Drop the existing SELECT policy for viewers and recreate with supervision included
DROP POLICY IF EXISTS "Viewers can only see assigned incidents" ON public.incidents;

CREATE POLICY "Admin users and supervision can view all incidents"
ON public.incidents
FOR SELECT
USING (
  is_admin(auth.uid()) OR 
  is_moderator(auth.uid()) OR 
  is_supervision(auth.uid()) OR
  (is_viewer(auth.uid()) AND (assigned_to = auth.uid()))
);