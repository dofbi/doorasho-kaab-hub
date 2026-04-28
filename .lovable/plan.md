## Allow Moderators to View Polling Stations in Their Assigned Federal State

### Current Behavior
Moderators can only `SELECT` polling stations they personally `created_by`. As a result the admin Polling Stations page only shows stations they created — not all stations in their assigned federal state.

The existing `get_user_region(user_id)` function returns the moderator's `federal_state` derived from `profiles.polling_station_id → polling_stations.federal_state`. This is already used by `incidents` RLS for the same scoping pattern.

### Change
Add a new SELECT RLS policy on `public.polling_stations` so moderators can view every station whose `federal_state` matches their assigned region.

### Migration

```sql
CREATE POLICY "Moderators can view stations in their federal state"
  ON public.polling_stations
  FOR SELECT
  USING (
    public.is_moderator(auth.uid())
    AND public.get_user_region(auth.uid()) IS NOT NULL
    AND federal_state = public.get_user_region(auth.uid())
  );
```

This is additive (RLS policies are OR-combined). Existing policies remain:
- Admins view all
- Public views active stations (`is_active = true`)
- Moderators view their own created stations

### Scope Notes
- Read-only expansion. INSERT/UPDATE/DELETE permissions for moderators stay limited to `created_by = auth.uid()` — they can see, but not edit, peer stations in their state.
- No frontend changes needed; `src/pages/admin/PollingStations.tsx` already does a plain `select * from polling_stations` and will now return the broader set automatically for moderators.
- Public site (`/voter-guide`) is unaffected — it relies on the existing "Anyone can view active polling stations" policy.
