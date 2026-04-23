

Update the polling-stations CSV import template and parser to include `federal_state`, matching the admin form and database schema.

## Changes to `src/components/admin/CSVImportDialog.tsx`

1. **Add `federal_state` to the template and types**
   - Add `federal_state: string | null` to the `ParsedStation` interface.
   - Insert `"federal_state"` into `OPTIONAL_COLUMNS` (placed right after `name`/`address`, before `region`, to mirror the admin form order).
   - Add a `VALID_FEDERAL_STATES` constant with the 7 keys from `SOMALI_REGION_CONFIG`: `banadir`, `puntland`, `jubaland`, `south_west`, `galmudug`, `hirshabelle`, `somaliland`.

2. **Update the downloaded template**
   - Update `downloadTemplate` so headers include `federal_state` and the example row provides a realistic value (e.g. `banadir` for the Mogadishu sample).
   - Optionally add a second example row showing another federal state (e.g. Puntland/Garowe) so admins can see the expected lowercase key format.

3. **Update the parser**
   - In `parseCSV`, read `federal_state` via `getValue("federal_state")`, normalize to lowercase, default to `null` when empty.
   - Validate: if provided and not in `VALID_FEDERAL_STATES`, push a clear error like `Invalid federal_state: X. Must be one of: banadir, puntland, jubaland, south_west, galmudug, hirshabelle, somaliland`.
   - Include `federal_state` in the pushed `ParsedStation` object.

4. **Update the preview table**
   - Add a `Federal State` column to the preview `Table` (between Region and Capacity), rendering the value or `—`.

## Changes to `src/pages/admin/PollingStations.tsx`

1. **Accept `federal_state` on import**
   - Confirm the `onImport` handler/insert payload includes `federal_state`. If the current insert mapping omits it, add it so the new column flows through to Supabase. (No DB migration needed — column already exists.)

## Validation

- Download the new template and confirm `federal_state` appears as a header and the example uses a valid lowercase key.
- Import a CSV with valid and invalid `federal_state` values and confirm:
  - Valid rows import and appear with the correct Federal State badge in the admin list.
  - Invalid values are flagged with a clear error in the preview and excluded from import.
- Existing CSVs without `federal_state` continue to import successfully (column is optional).

## Files involved

- `src/components/admin/CSVImportDialog.tsx`
- `src/pages/admin/PollingStations.tsx`

