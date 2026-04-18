
Two changes to `src/pages/admin/Users.tsx` (UI only — DB schema already supports it via `profiles.current_city`, `profiles.polling_station_id`, and `polling_stations.region`).

## 1. Add a "Region" filter to the Add Team Member dialog

The polling station dropdown currently lists every active station with its region in parentheses. With many stations this is hard to navigate. Add a Region selector above it that filters the polling station list to that region only.

- New state: `selectedRegion` (string | "all").
- Derive `regions` from `pollingStations` by extracting unique non-null `region` values, sorted.
- New `<Select>` "Region" above "Poll Station" with options: "All regions" + each unique region.
- When the region changes, reset `pollingStationId` and filter the station dropdown to stations whose `region === selectedRegion`.
- Reset `selectedRegion` in `resetForm()`.

Note: We do NOT add a separate `region` column to `profiles` — a user's effective region is derived from their assigned polling station (this is already how `get_user_region` works in RLS). Keeping it derived avoids drift between profile.region and the station's actual region.

## 2. Make team members editable

Today `handleEditRole` only allows changing the role. Replace the "Edit Role" dialog with a fuller "Edit Team Member" dialog that lets admins update:

- Full Name (`profiles.full_name`)
- Role (`user_roles.role`) — admins only; moderators see it disabled
- Region filter (UI only, same pattern as Add)
- Polling Station (`profiles.polling_station_id`) — nullable / "Unassigned" option
- Current City (`profiles.current_city`)

### Implementation
- New state group for edit form: `editFullName`, `editCurrentCity`, `editPollingStationId`, `editSelectedRegion` (in addition to existing `editRole`).
- `handleEditRole` (rename to `handleEditUser`) prefills all five fields from the selected `UserWithRole` (deriving `editSelectedRegion` from `user.profile.polling_station?.region ?? "all"`).
- New mutation `updateUserMutation`:
  1. `update profiles` set `full_name`, `current_city`, `polling_station_id` where `id = user_id`.
  2. If role changed AND caller is admin → `update user_roles` set `role` where `id = roleId`.
  3. Invalidate `["admin-users"]`.
- Permission gate: only admins can edit (the existing UI already gates "Actions" with `canManageUser`; moderators can keep the menu but the edit dialog will only show editable role for admins — for now we restrict the Edit menu item to admins to keep scope clean).
- Empty/Unassigned polling station: include a `<SelectItem value="__none__">Unassigned</SelectItem>` and translate to `null` on save.

### RLS check
- `profiles` already has policy "Admins can update any profile is_active status" — the USING/CHECK is `is_admin(auth.uid())` which permits updating ANY profile column for admins. Good for full_name/current_city/polling_station_id.
- `user_roles` already has "Only admins can update roles". Good.
- No migration needed.

## Files touched
- `src/pages/admin/Users.tsx` only.

## Out of scope (ask if you want it)
- Adding a separate `region` column on profiles (we derive from polling station instead).
- Letting moderators edit users they created (currently admins only for the new edit dialog).
- Translating the new labels to Somali in the admin UI.
