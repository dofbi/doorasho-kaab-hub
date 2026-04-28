-- Allow moderators to insert polling stations into their assigned federal state
CREATE POLICY "Moderators can insert stations in their federal state"
ON public.polling_stations
FOR INSERT
TO public
WITH CHECK (
  is_moderator(auth.uid())
  AND get_user_region(auth.uid()) IS NOT NULL
  AND federal_state = get_user_region(auth.uid())
  AND created_by = auth.uid()
);

-- Allow moderators to update any polling station in their assigned federal state
CREATE POLICY "Moderators can update stations in their federal state"
ON public.polling_stations
FOR UPDATE
TO public
USING (
  is_moderator(auth.uid())
  AND get_user_region(auth.uid()) IS NOT NULL
  AND federal_state = get_user_region(auth.uid())
)
WITH CHECK (
  is_moderator(auth.uid())
  AND get_user_region(auth.uid()) IS NOT NULL
  AND federal_state = get_user_region(auth.uid())
);

-- Allow moderators to delete any polling station in their assigned federal state
CREATE POLICY "Moderators can delete stations in their federal state"
ON public.polling_stations
FOR DELETE
TO public
USING (
  is_moderator(auth.uid())
  AND get_user_region(auth.uid()) IS NOT NULL
  AND federal_state = get_user_region(auth.uid())
);