# Hide empty Location & Evidence sections on Incident Detail

## Goal
On the admin Incident Detail page, only render the **GPS Coordinates** card and the **Evidence Files** card when there is actual data. No map, no empty-state placeholders.

## Changes

**File:** `src/pages/admin/IncidentDetail.tsx`

1. **GPS Coordinates card** (around line 1621)
   - Currently always renders, showing `—` for missing latitude/longitude.
   - Wrap the entire card so it only renders when `incident.latitude != null && incident.longitude != null`.
   - Exception: keep it visible while `editingCoords` is true so admins/moderators editing coords aren't kicked out mid-edit.
   - When coordinates don't exist and the user has edit rights, show a small inline "Add GPS coordinates" button (in the Assignment card area or as a compact card) so they can still add them. If you'd rather drop this entirely and only allow editing when coords already exist, say so.

2. **Evidence Files card** (around line 1417)
   - Already gated by `evidenceFiles.length > 0` — no change needed, but confirm hide-when-empty behavior is correct.

3. **PDF export** (around line 1156)
   - Already conditionally renders GPS coordinates and evidence section in the print HTML — no change needed.

## Open question
Should the "Add GPS coordinates" affordance remain accessible when coords are missing, or hide the card completely with no way to add coords from the detail page?
