
User wants viewers restricted to ONLY incidents assigned to them (not all incidents in their region).

## Current behavior
RLS for SELECT on `incidents`:
```
is_viewer(auth.uid()) AND region = get_user_region(auth.uid())
```
Viewers see every incident in their federal state.

## Desired behavior
Viewers see ONLY incidents where `assigned_to = auth.uid()`. Region no longer matters for viewers.

## Changes

### 1. Migration — update `incidents` SELECT policy
Drop and recreate "Admin users and supervision can view all incidents" with viewer clause changed:

```sql
DROP POLICY "Admin users and supervision can view all incidents" ON public.incidents;

CREATE POLICY "Admin users and supervision can view all incidents"
ON public.incidents FOR SELECT
USING (
  is_admin(auth.uid())
  OR is_supervision(auth.uid())
  OR (is_moderator(auth.uid()) AND get_user_region(auth.uid()) IS NOT NULL AND region = get_user_region(auth.uid()))
  OR (is_viewer(auth.uid()) AND assigned_to = auth.uid())
);
```

### 2. Migration — update `get_incident_for_user()` function
The viewer branch currently filters by region. Change it to filter by `assigned_to = auth.uid()` so single-incident fetches stay consistent with the policy.

### 3. Frontend
No changes needed — `fetchIncidentsForRole` and detail pages just rely on RLS to filter results. Viewers will automatically see only their assigned incidents.

## Out of scope
- Notifying viewers when assigned (already handled by `notify_user_on_incident_assignment` trigger).
- Changing moderator scope (still region-based).
- Hiding the "Assigned to me" filter UI for viewers (not needed — list will already be only their assigned cases).

## Files touched
- New migration: update SELECT policy on `incidents` + update `get_incident_for_user` viewer branch.
