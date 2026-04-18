
## Plan: Region-Based Incident Access for Moderators & Viewers

Restrict moderators and viewers so they only see incidents whose `region` matches the region of their assigned polling station. Admins and supervision keep full access. If the user has no polling station (or the station has no region), they see no incidents.

### 1. New SQL helper function — `public.get_user_region(_user_id uuid)`
Returns the `region` from the polling station referenced by the user's profile. `STABLE`, `SECURITY DEFINER`, `search_path = public`. Returns `NULL` when no station or no region.

### 2. Update RLS on `public.incidents`
Replace the existing SELECT policy `"Admin users and supervision can view all incidents"` with one that enforces region scoping for moderators and viewers:

```sql
USING (
  is_admin(auth.uid())
  OR is_supervision(auth.uid())
  OR (
    is_moderator(auth.uid())
    AND get_user_region(auth.uid()) IS NOT NULL
    AND region = get_user_region(auth.uid())
  )
  OR (
    is_viewer(auth.uid())
    AND get_user_region(auth.uid()) IS NOT NULL
    AND region = get_user_region(auth.uid())
  )
)
```

Note: this drops the previous `viewer AND assigned_to = auth.uid()` rule per your "Region from their assigned polling station" choice — viewers now see all incidents in their region, not just ones assigned to them. If you'd rather keep both (region OR assigned), say so before approving.

### 3. Update `incidents_restricted` view access
The view inherits from base `incidents` via `security_invoker=on`, so the new policy automatically scopes it. No view changes needed — verified against `mem://technical/database-view-security`.

### 4. Update the `get_incident_for_user` RPC
Add the same region check for moderator/viewer branches so single-incident lookups stay consistent with the list query.

### 5. UI: empty-state hint
In `src/pages/admin/Incidents.tsx`, when the result list is empty AND the user is moderator/viewer, show a small note: "No incidents in your assigned region. Ask an admin to update your polling station." (Non-blocking copy change.)

### Files touched
- New migration: helper function + replace SELECT policy + update `get_incident_for_user`
- `src/pages/admin/Incidents.tsx` — empty-state copy

### Out of scope (ask if you want it)
- Changing UPDATE policies (moderators can still update any incident — only SELECT is region-scoped)
- Filtering the assignment dropdown by region
- Region-scoping the dashboard charts (currently uses `incidents_public`)
