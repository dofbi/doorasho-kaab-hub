-- Drop existing INSERT/UPDATE/DELETE policies that gave moderators full access
DROP POLICY IF EXISTS "Admins and moderators can insert polling stations" ON public.polling_stations;
DROP POLICY IF EXISTS "Admins and moderators can update polling stations" ON public.polling_stations;
DROP POLICY IF EXISTS "Only admins can delete polling stations" ON public.polling_stations;
DROP POLICY IF EXISTS "Admin users can view all polling stations" ON public.polling_stations;

-- SELECT: Admins see all
CREATE POLICY "Admins can view all polling stations"
ON public.polling_stations
FOR SELECT
USING (is_admin(auth.uid()));

-- SELECT: Moderators see only their own
CREATE POLICY "Moderators can view their own polling stations"
ON public.polling_stations
FOR SELECT
USING (is_moderator(auth.uid()) AND created_by = auth.uid());

-- INSERT: Admins can insert anything
CREATE POLICY "Admins can insert polling stations"
ON public.polling_stations
FOR INSERT
WITH CHECK (is_admin(auth.uid()));

-- INSERT: Moderators can insert only as themselves
CREATE POLICY "Moderators can insert their own polling stations"
ON public.polling_stations
FOR INSERT
WITH CHECK (is_moderator(auth.uid()) AND created_by = auth.uid());

-- UPDATE: Admins can update any
CREATE POLICY "Admins can update polling stations"
ON public.polling_stations
FOR UPDATE
USING (is_admin(auth.uid()))
WITH CHECK (is_admin(auth.uid()));

-- UPDATE: Moderators can update only their own
CREATE POLICY "Moderators can update their own polling stations"
ON public.polling_stations
FOR UPDATE
USING (is_moderator(auth.uid()) AND created_by = auth.uid())
WITH CHECK (is_moderator(auth.uid()) AND created_by = auth.uid());

-- DELETE: Admins
CREATE POLICY "Admins can delete polling stations"
ON public.polling_stations
FOR DELETE
USING (is_admin(auth.uid()));

-- DELETE: Moderators only their own
CREATE POLICY "Moderators can delete their own polling stations"
ON public.polling_stations
FOR DELETE
USING (is_moderator(auth.uid()) AND created_by = auth.uid());

-- (Public "Anyone can view active polling stations" policy is preserved.)
