# Normalize Evidence Files and GPS into Separate Tables

Move evidence files and GPS coordinates off the `incidents` table into their own dedicated tables, so each file and each location is a row. This enables file-level metadata, GPS history, and cleaner admin UIs.

## What changes for users

- **Evidence Files table** (`incident_evidence_files`): one row per uploaded file, with filename, storage path, uploader, and timestamp. Admins can later add captions, delete individual files, or track who uploaded what.
- **GPS Locations table** (`incident_locations`): one row per coordinate capture, with latitude/longitude, source (reporter/admin edit), and timestamp. Keeps a history instead of overwriting.
- Existing data on `incidents.evidence_files`, `incidents.latitude`, `incidents.longitude` is copied into the new tables, then the old columns are dropped.
- Admin Incident Detail page shows both as proper tables backed by the new schema.
- Public Report form keeps working: it inserts the incident, then inserts child rows for files + GPS.

## New schema

### `incident_evidence_files`
- `id` uuid PK
- `incident_id` uuid (references incidents.id, cascade delete)
- `file_path` text (path in `evidence` storage bucket)
- `file_name` text
- `file_type` text (extension or mime)
- `uploaded_by` uuid nullable (auth.uid or null for anonymous reports)
- `created_at` timestamptz

### `incident_locations`
- `id` uuid PK
- `incident_id` uuid (references incidents.id, cascade delete)
- `latitude` numeric
- `longitude` numeric
- `source` text ('reporter' | 'admin_edit')
- `captured_by` uuid nullable
- `created_at` timestamptz

The latest row per incident (by `created_at DESC`) is treated as the current GPS.

## RLS policies

Mirror the existing `incidents` access rules:
- **SELECT**: admins/supervision see all; moderators see rows whose parent incident is in their region; viewers see rows for incidents assigned to them.
- **INSERT**: anyone can insert (matches public Report form); admin users can also insert.
- **UPDATE/DELETE**: admins only (moderators can update within their region for locations).

## Migration steps (SQL)

1. Create `incident_evidence_files` and `incident_locations` with RLS.
2. Backfill:
   - For each incident with `evidence_files` not null, insert one row per array element.
   - For each incident with `latitude` and `longitude` not null, insert one row with `source = 'reporter'`.
3. Drop columns `incidents.evidence_files`, `incidents.latitude`, `incidents.longitude`.
4. Update views `incidents_public` and `incidents_restricted` to remove the dropped columns (and optionally join the latest location for non-PII GPS).

## Code changes

- **`src/pages/Report.tsx`**: after inserting the incident, insert child rows into `incident_evidence_files` (one per uploaded file) and one row into `incident_locations` if coordinates exist. Remove `evidence_files`, `latitude`, `longitude` from the `incidents` insert payload.
- **`src/pages/admin/IncidentDetail.tsx`**: fetch from the new tables instead of reading array/lat/lng columns. GPS edit writes a new row to `incident_locations` instead of updating `incidents`. Evidence delete removes a single row + storage object.
- **`src/hooks/useIncidents.ts`**: no shape change to incident list, but drop references to the removed columns. Add small helpers `useIncidentEvidence(incidentId)` and `useIncidentLocations(incidentId)`.
- **`src/components/admin/IncidentMap.tsx`** and dashboard map widget: switch to reading latest location row per incident (via a view or join) instead of `incidents.latitude/longitude`.
- **Types**: `src/integrations/supabase/types.ts` regenerates automatically after migration.

## Risk / things to confirm

- The `incidents_public` view is used by public tracking and charts and currently exposes lat/lng. We'll either (a) keep lat/lng exposed via the latest-location join, or (b) remove from the view if not needed publicly. Default: keep the join so the public map keeps working.
- Storage objects in the `evidence` bucket are not moved — only the DB pointer location changes.
- Backfill is one-shot inside the migration; safe because old columns are dropped in the same transaction.
