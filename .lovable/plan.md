
User wants the Assign-to dropdown on the incident detail page to show each viewer's polling station next to their name, so admins/moderators know where the viewer is based before assigning.

## Investigation needed
Find the assign UI on `/admin/incidents/:id` — likely in `src/pages/admin/IncidentDetail.tsx`. Check how assignable users are fetched (probably profiles + user_roles where role='viewer'), and whether `polling_station_id` / station name is currently joined in.

## Plan

### 1. Update assignee fetch query
In `IncidentDetail.tsx` (assignee fetch), change the profiles select to include the polling station join:
```
.select("id, full_name, email, polling_station:polling_stations(name, federal_state)")
```
Two-step fetch may be needed since `profiles → polling_stations` has no FK; if the embedded select fails, fall back to:
1. Fetch viewer/moderator profiles with `polling_station_id`.
2. Fetch matching polling stations in a second query and merge client-side.

### 2. Update the assignee dropdown rendering
In each `<SelectItem>`, render two lines:
- Line 1: `full_name || email`
- Line 2 (muted, smaller): polling station name + federal state label from `SOMALI_REGION_CONFIG`, or "No station assigned"

Example shape:
```
Ahmed Ali
Wadajir Primary · Banadir
```

### 3. Optional polish
- Sort viewers so those with a polling station in the **same federal state as the incident** appear first (incident has `region` field; viewer station has `federal_state`). Helps moderators pick a relevant viewer fast.

### Out of scope
- Changing who is assignable (still all viewers + moderators, per existing logic).
- Showing polling station on the assignment confirmation toast or in the activity log.
- Adding a federal-state filter in the dropdown.

### Files touched
- `src/pages/admin/IncidentDetail.tsx` — fetch query + SelectItem rendering (and optional sort).
