

Update the polling stations CSV **export** so its columns match the import template (which now includes `federal_state`). This keeps export → edit → re-import workflows lossless.

## Change to `src/pages/admin/PollingStations.tsx`

In `handleExportCSV` (around line 326):

1. **Add `federal_state` to the header row**, placed right after `address` to mirror the import template order:
   ```
   ["name", "address", "federal_state", "region", "city", "hours", "phone", "capacity", "latitude", "longitude", "is_active"]
   ```

2. **Add the matching value** in the per-station row, output in lowercase to match the validated import keys (`banadir`, `puntland`, `jubaland`, `south_west`, `galmudug`, `hirshabelle`, `somaliland`), wrapped/escaped like the other text fields:
   ```
   `"${(station.federal_state || "").toLowerCase().replace(/"/g, '""')}"`
   ```

3. Leave the filename, blob handling, and toast unchanged.

## Validation

- Export CSV from an admin account containing stations with and without `federal_state`.
- Confirm the new `federal_state` column appears in the header and rows are populated with lowercase keys (or empty when missing).
- Re-import the exported file via Import CSV and confirm:
  - No validation errors are raised on the `federal_state` column.
  - Stations import cleanly with the same Federal State badges as before.

## Files involved

- `src/pages/admin/PollingStations.tsx`

