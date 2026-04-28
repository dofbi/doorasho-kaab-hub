## Goal

Confirm + finalize moderator user creation: moderators can create **viewers only**, and the **Federal State** in the Add User dialog is **locked to the moderator's own federal state** (same behavior as the Add Polling Station form). The Region and Polling Station selectors then only show options from within that state.

## What's already in place (no changes needed)

- Edge function `create-admin-user` already enforces:
  - Moderators can create users.
  - Moderators can create **only viewers** (returns 403 otherwise).
- `Users.tsx` already exposes the Add Team Member button to moderators (`canAddUsers = isAdmin || isModerator`) and limits the role dropdown to `["viewer"]` for moderators.

## What's missing / the bug

In the Add User dialog, the **Federal State** dropdown currently shows all federal states for moderators, so a moderator can pick any state. It should be locked — same pattern as Add Polling Station.

## Changes

### `src/pages/admin/Users.tsx`

1. **Fetch the moderator's federal state** (only for moderators), using the existing `get_user_region` RPC — mirroring `PollingStations.tsx`:
   ```ts
   const isModeratorOnly = isModerator && !isAdmin;
   const { data: moderatorFederalState } = useQuery({
     queryKey: ["my-federal-state", session?.user?.id],
     queryFn: async () => {
       const { data, error } = await supabase.rpc("get_user_region", { _user_id: session!.user.id });
       if (error) throw error;
       return (data as string | null) ?? null;
     },
     enabled: !!session?.user?.id && isModeratorOnly,
   });
   ```

2. **Auto-set + lock the Add dialog's Federal State** when the dialog opens for a moderator:
   - When `addDialogOpen` becomes true and the moderator's state is known, set `selectedFederalState = moderatorFederalState` (and reset region/polling station).
   - In `resetForm()`, default `selectedFederalState` to `moderatorFederalState ?? "all"` so it stays locked across opens.

3. **Disable the Federal State `<Select>`** in the Add dialog when `isModeratorOnly && moderatorFederalState`. Add a small helper text below it: *"Locked to your assigned federal state."*

4. **Hide the "All federal states" option** for moderators — only show their own state in the dropdown so the lock is visually consistent.

5. **Edit dialog** (same treatment, optional but matching): if a moderator opens Edit, lock `editSelectedFederalState` to their own state too. Region/Polling Station already filter from there.

No database / RLS changes are required for this step (the previous plan around extending RLS for managing other team members was declined and is not part of this scope).

## Technical notes

- The existing derived lists (`addStationsByFedState`, `filteredAddStations`) will automatically narrow Region and Polling Station to the moderator's state once `selectedFederalState` is locked — no extra filtering logic needed.
- `create-admin-user` already validates `role === "viewer"` server-side, so the UI lock is defense-in-depth, not the only gate.
- Use `useEffect` (not inline `setTimeout`) when syncing `selectedFederalState` to `moderatorFederalState` to keep state updates idiomatic.

## Out of scope

- Letting moderators view/edit/delete other team members.
- Any new RLS policies on `profiles` or `user_roles`.
