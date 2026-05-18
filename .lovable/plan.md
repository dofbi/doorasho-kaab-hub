# Show all submitted report data on Track Case page

Right now the public Track page only renders a subset of what the reporter actually submits. Goal: surface every field the user filled in on the report form (system + custom), plus the live status timeline — while keeping reporter PII hidden.

## What will be added to the Track page

Currently displayed: tracking code, status + progress bar, incident type, location, submitted date, GPS, description, resolution, evidence files.

To be added (only when a value exists):

- **Title** of the case (auto-generated from type + location).
- **Priority** badge (low / medium / high / urgent).
- **Administrative location**: City, District, Federal State / Region (shown as separate fields).
- **Incident date** and **incident time** (the time the incident occurred — distinct from submission date).
- **Anonymous flag** — small badge "Submitted anonymously" when true.
- **Last updated** timestamp under the status header.
- **Custom form responses** — every answer the reporter gave to admin-defined custom fields, with the field's label (localized EN/SO) and the value formatted by type (text, select, multi-select, checkbox, number, date, etc.).
- **Status history timeline** — every status change with timestamp and (optional) public note, rendered as a vertical timeline below the progress bar.

Reporter PII (name, phone, email) stays hidden — never exposed on the public page.

## Technical changes

### 1. Database (migration)

- Extend the `incidents_public` view to also expose `priority` and `updated_at` (updated_at already present, priority is missing).
- Create a `incident_form_responses_public` view that joins `incident_form_responses` with `incident_form_fields` and `incidents` so anyone holding a tracking code can read the responses for that one incident. Columns: `tracking_code`, `field_id`, `label`, `label_so`, `field_type`, `sort_order`, `value`. Grant `SELECT` to `anon` + `authenticated`.
- Create a `status_history_public` view that joins `status_history` with `incidents` exposing `tracking_code`, `old_status`, `new_status`, `created_at`, and a public-safe `notes` (only when an admin marks the note as public — for now expose `notes` as `NULL` to be safe, or add a `is_public` column to `status_history` defaulting to `false` and only include rows where `is_public = true`). Simplest first pass: expose status transitions + timestamps only, no notes.

All three views are read-only and filtered by tracking code on the client.

### 2. Frontend (`src/pages/Track.tsx`)

- Update the `PublicIncident` type to include `title`, `priority`, `city`, `district`.
- After fetching the incident, fire two more queries in parallel:
  - `incident_form_responses_public` filtered by `tracking_code` → render in a new "Additional Details" section, one row per response, value-formatted by `field_type`.
  - `status_history_public` filtered by `tracking_code` → render as a vertical timeline ("Submitted → Verified → Assigned → …") with relative timestamps.
- Add the new fields to the existing details grid (priority badge next to status, city/district/region in the location block, incident_date + incident_time in their own row, anonymous badge near the tracking code, "Last updated X ago" under the status pill).
- Add i18n strings (EN + SO) for all new labels.
- Keep the existing no-cache evidence fetch behavior.

### 3. Out of scope

- No changes to the Report submission flow.
- No changes to admin pages.
- Reporter PII remains hidden on the public Track page.

## Files touched

- New migration (3 view changes).
- `src/pages/Track.tsx` — extend type, add 2 fetches, add UI sections.
- `src/i18n/translations/en.json` + `so.json` — new labels.
