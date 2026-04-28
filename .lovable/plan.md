## Allow Moderators Full CRUD on Polling Stations in Their Federal State

### Goal
Moderators should be able to **add, edit, update, and delete any polling station** within their assigned federal state — not only ones they personally created. Other federal states remain hidden and untouchable.

### Database changes (migration)

Add three new RLS policies on `polling_stations` that grant moderators write access to any row whose `federal_state` matches their assigned state (via `get_user_region(auth.uid())`):

```sql
-- INSERT: moderators can create stations in their federal state
CREATE POLICY "Moderators can insert stations in their federal state"
ON public.polling_stations
FOR INSERT TO public
WITH CHECK (
  is_moderator(auth.uid())
  AND get_user_region(auth.uid()) IS NOT NULL
  AND federal_state = get_user_region(auth.uid())
  AND created_by = auth.uid()
);

-- UPDATE: moderators can edit any station in their federal state
CREATE POLICY "Moderators can update stations in their federal state"
ON public.polling_stations
FOR UPDATE TO public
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

-- DELETE: moderators can delete any station in their federal state
CREATE POLICY "Moderators can delete stations in their federal state"
ON public.polling_stations
FOR DELETE TO public
USING (
  is_moderator(auth.uid())
  AND get_user_region(auth.uid()) IS NOT NULL
  AND federal_state = get_user_region(auth.uid())
);
```

The existing "Moderators can insert/update/delete their own polling stations" policies stay (they're additive — `OR` semantics — and continue to cover edge cases like stations created before a federal_state was set).

### Frontend change — `src/pages/admin/PollingStations.tsx`

Remove the row-level "View only" gate so moderators see the full action menu (Edit / Activate-Deactivate / Delete) on every station now visible to them — RLS already enforces the boundary:

```tsx
// Before
{(!isModeratorOnly || station.created_by === user?.id) ? (
  <DropdownMenu>...</DropdownMenu>
) : (
  <span className="text-xs text-muted-foreground">View only</span>
)}

// After
<DropdownMenu>...</DropdownMenu>
```

### Files touched
- New SQL migration with the 3 RLS policies above
- `src/pages/admin/PollingStations.tsx` — drop the View-only fallback in the row action cell

### Out of scope
- No change to admin/supervision/viewer behavior
- The Federal State lock in the form (already in place) prevents moderators from accidentally moving a station out of their state during edit
