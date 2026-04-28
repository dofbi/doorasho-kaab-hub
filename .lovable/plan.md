## Show Moderators All Polling Stations in Their Federal State

### Problem
The RLS policy already grants moderators SELECT access to every polling station whose `federal_state` matches their assigned region (migration applied last turn). However, `src/pages/admin/PollingStations.tsx` still applies a hard client-side filter:

```ts
const isModeratorOnly = userRole === "moderator";
// ...
if (isModeratorOnly && user?.id) {
  query = query.eq("created_by", user.id);
}
```

This restricts the list to stations the moderator personally created, hiding the broader set the database now allows.

### Change
Remove the client-side `created_by` filter for moderators. RLS already scopes the query correctly:
- Admins → all stations
- Moderators → all stations in their assigned federal state
- Anyone → active stations (public)

### Edits in `src/pages/admin/PollingStations.tsx`
1. Drop the `isModeratorOnly`-based query branch — let the `select * from polling_stations` run unfiltered and rely on RLS.
2. Simplify the `queryKey` to just `["polling-stations"]` (no need to key by user id since RLS handles scoping).
3. Leave write logic untouched — `created_by: user?.id` on insert is still correct, and edit/delete permissions remain limited to stations the moderator created (per existing UPDATE/DELETE policies).

### UX note
Moderators will now see peer-created stations in their state as read-only rows. The existing row action menu (Edit / Delete) will simply fail at the RLS layer if invoked on a station they don't own. To prevent confusing error toasts, hide the Edit/Delete actions for moderators on rows where `created_by !== user.id`.

### Technical summary
- Frontend-only change, no new migration needed.
- File touched: `src/pages/admin/PollingStations.tsx` (query filter + row action visibility).
