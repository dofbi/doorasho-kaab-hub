## Scope Polling Stations to Moderator's Federal State

### Goal
For moderator users, the Polling Stations admin page should:
- Show only stations matching their assigned federal state (already enforced by RLS — no changes needed there).
- Filter the **Federal State / Region / City** dropdowns so they only list values from within the moderator's state — hiding all other federal states, regions and cities.
- Pre-fill and lock the Federal State field in the Create/Edit form so moderators can't create stations outside their state.

Admins, supervision and viewers see the page unchanged.

### Changes — `src/pages/admin/PollingStations.tsx`

1. **Fetch the moderator's federal state** via the existing `get_user_region` RPC:
   ```ts
   const { data: moderatorFederalState } = useQuery({
     queryKey: ["my-federal-state", user?.id],
     queryFn: async () => {
       const { data, error } = await supabase.rpc("get_user_region", { _user_id: user!.id });
       if (error) throw error;
       return data as string | null;
     },
     enabled: !!user?.id && isModeratorOnly,
   });
   ```

2. **Filter dropdown options** — when `isModeratorOnly` and `moderatorFederalState` is set:
   - `federalStateOptions`: replace the dropdown with a static read-only label showing the moderator's state (no Select needed since there's only one valid value).
   - `regionOptions`: derive only from stations whose `federal_state === moderatorFederalState`.
   - `cityOptions`: derive only from stations matching both the moderator's federal state AND the active `regionFilter`.

3. **Force-apply the federal state filter** for moderators:
   - Initialize `federalStateFilter` to `moderatorFederalState` once it loads.
   - Hide the Federal State `<Select>` for moderators; show a small badge instead (e.g. "Federal State: Banaadir").

4. **Lock the form's Federal State field** for moderators:
   - In `handleOpenCreate`, pre-fill `formData.federal_state = moderatorFederalState`.
   - In `handleOpenEdit`, if the row's federal_state matches the moderator's, allow edit; the field stays disabled.
   - Render the Federal State `<Select>` (or `<Input>`) as `disabled` for moderators with the value set to their state.
   - Constrain the form's Region and City inputs so suggestions/options come only from the moderator's state.

5. **Constrain CSV import** — in `bulkImportMutation`, for moderators override every row's `federal_state` with `moderatorFederalState` before insert, so they can't bulk-create stations outside their state (RLS would reject anyway, but this gives a clean UX).

### Files touched
- `src/pages/admin/PollingStations.tsx` (UI scoping + form lock + import override)

No DB migration needed — RLS already enforces the read/write boundary.

### Out of scope
- Admins, supervision, viewers — no behavior change.
- The public `PollingStationFinderSection` — unaffected.
