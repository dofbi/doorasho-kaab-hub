## Scope Polling Stations page to a moderator's assigned federal state

### Current behavior
- The list query already returns only stations the moderator can see (RLS scopes to their `federal_state` + their own creations).
- However, the filter dropdowns and the create/edit form do not reflect this scoping:
  - The **Federal State** filter shows "All Federal States" plus whatever values appear in the data — confusing for moderators (they have only one).
  - The **Region** and **City** filters are derived from `stations`, so they already happen to be scoped to whatever RLS returned — no change needed there.
  - In the **Add / Edit Station form**, a moderator can pick any federal state from the full `SOMALI_REGION_CONFIG` list, and any region/city via free-text inputs — they could accidentally create a station outside their state, which would then disappear from their list (RLS).

### Goal
For users with role `moderator`:
1. Hide the Federal State filter dropdown on the toolbar (only one value applies).
2. In the create/edit form, lock the **Federal State** field to their assigned federal state (read-only display, value pre-filled).
3. Constrain the **Region** dropdown choices in both the filter and the form to regions that belong to the moderator's federal state.
4. Constrain the **City** input/dropdown similarly so they can only pick cities within their assigned federal state / chosen region (using existing data + `useLocationOptions`).

Admins and supervisors keep the current full-access behavior.

### Implementation outline

File: `src/pages/admin/PollingStations.tsx`

1. **Get the moderator's federal state**
   - Add a query that fetches the current user's region via the same mechanism used elsewhere (`get_user_region` is server-side; on the client we read it from the moderator's profile/assignment). Inspect existing hooks (`useProfile`, `AuthContext`) — there is likely already a `userRegion` available; if not, add a small `useQuery` calling a server function or selecting from `profiles`/`user_roles` metadata.
   - Expose it as `moderatorFederalState: string | null`.

2. **Filter toolbar (lines ~498–510)**
   - When `isModeratorOnly && moderatorFederalState`, do not render the Federal State `<Select>`. Force `federalStateFilter` state to that value on mount so the existing filter logic stays consistent.

3. **Region & City filter options (lines ~351–364)**
   - Already naturally scoped because `stations` is RLS-filtered. No change required, but verify with the moderator's data.

4. **Create/Edit form (around lines 740–785)**
   - Federal State `<Select>`: when `isModeratorOnly`, render it disabled and pre-set `formData.federal_state` to `moderatorFederalState` (in `defaultFormData` initializer and `handleOpenCreate`).
   - Region/City inputs: replace the free-text inputs for moderators with `<Select>` populated from `useLocationOptions().regions` filtered to those whose federal state matches the moderator's. (If the regions option list does not currently carry a `federal_state` mapping, derive the allowed regions from the existing `stations` list as a fallback.)
   - On submit, double-check `formData.federal_state === moderatorFederalState` for moderators; otherwise show a toast and abort (defense in depth — RLS will also block).

5. **CSV import** (`bulkImportMutation`, lines 220–259)
   - For moderators, override `federal_state` on every imported row to `moderatorFederalState` (or reject rows with a different state) so they cannot bulk-insert stations outside their scope.

### Notes / out-of-scope
- No DB migration needed — RLS already enforces scoping; this is a UX/safety layer.
- Admin and supervision behavior is unchanged.
- The existing "View only" badge for peer-created stations within the same federal state is kept.
