CREATE POLICY "Moderators can view stations in their federal state"
  ON public.polling_stations
  FOR SELECT
  USING (
    public.is_moderator(auth.uid())
    AND public.get_user_region(auth.uid()) IS NOT NULL
    AND federal_state = public.get_user_region(auth.uid())
  );