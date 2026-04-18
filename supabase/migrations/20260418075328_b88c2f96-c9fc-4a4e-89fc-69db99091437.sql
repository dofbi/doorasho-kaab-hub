
DROP POLICY IF EXISTS "Admins and moderators can update incidents" ON public.incidents;

CREATE POLICY "Admins and moderators can update incidents"
ON public.incidents
FOR UPDATE
USING (
  is_admin(auth.uid())
  OR (
    is_moderator(auth.uid())
    AND public.get_user_region(auth.uid()) IS NOT NULL
    AND region = public.get_user_region(auth.uid())
  )
)
WITH CHECK (
  is_admin(auth.uid())
  OR (
    is_moderator(auth.uid())
    AND public.get_user_region(auth.uid()) IS NOT NULL
    AND region = public.get_user_region(auth.uid())
  )
);
