# Show Evidence & GPS Location on Public Track Case page

## Goal
On `/track`, after the reporter enters their DK- code, surface the two pieces that are currently missing:
1. **GPS Coordinates** (latitude / longitude with a Google Maps link)
2. **Evidence Files** sourced reliably from the normalized `incident_evidence_files` table

Apply the existing rule: **hide each block when empty**, no Leaflet map.

## Changes

**File:** `src/pages/Track.tsx`

1. **Add GPS Coordinates block** (new section under the Case Details grid, before Description)
   - Render only when `incident.latitude != null && incident.longitude != null`.
   - Show lat / lng (6 decimals, monospace) and an "Open in Google Maps" external link (`https://www.google.com/maps?q=lat,lng`).
   - Compact card style consistent with the rest of the Track UI; uses `MapPin` / `ExternalLink` icons already imported.

2. **Make Evidence resilient to the normalized source of truth**
   - Replace the current dependency on `incident.evidence_files` (cached array) with a fetch from `incident_evidence_files` keyed by `incident_id`, falling back to the cached array if the table returns empty.
   - Continue resolving each file path via the existing `get-evidence-url` edge function (no RLS / auth change).
   - Continue to hide the entire Evidence block when there are zero files.

3. **No changes** to `incidents_public` view, RLS, or the edge function — both `latitude/longitude` and `evidence_files` are already exposed publicly via the view, and `incident_evidence_files` SELECT is permitted through the existing per-incident policy.

## Out of scope
- No Leaflet / embedded map.
- No edits to the admin Incident Detail page (already shows both).
- No change to the success screen on `/report`.

## Open question
Should the GPS block also appear for anonymous reports? (Currently coordinates are stored regardless of anonymity — assume yes unless you say otherwise.)
