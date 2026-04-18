
User confirmed: add Federal State as a NEW dropdown field on Polling Stations, keeping the existing free-text Region field intact.

## Plan: Add "Federal State" dropdown to Polling Stations

### 1. DB migration
Add a nullable column `federal_state text` to `public.polling_stations`. No constraint — UI enforces values from `SOMALI_REGION_CONFIG` keys. Existing rows stay `NULL` until edited.

### 2. UI — `src/pages/admin/PollingStations.tsx`
- Import `SOMALI_REGION_CONFIG` from `@/lib/incidentBadges`.
- Add `federal_state` to the form state (default `""` = unspecified).
- Add a new `<Select>` "Federal State" field in the create/edit dialog, placed directly above the existing free-text "Region" input. Options: "Unspecified" + one item per `SOMALI_REGION_CONFIG` entry (value = key, label = `config.label`).
- If editing a row whose `federal_state` value isn't in the config (shouldn't happen but defensive), show as a disabled "Legacy: <value>" item.
- Add a "Federal State" column to the polling stations table, rendered with `SOMALI_REGION_CONFIG[federal_state]?.label ?? "—"`.
- Save logic: send `federal_state || null` on insert/update.

### 3. Out of scope
- Wiring `federal_state` into RLS / `get_user_region` (free-text `region` still drives that).
- Backfilling existing rows.
- Adding it to the Add/Edit Team Member dialog.
- Filtering polling stations list by federal state.

Tell me if you want any of those next.

### Files touched
- New migration: add `federal_state` column.
- `src/pages/admin/PollingStations.tsx`: form + table column.
