
Goal: make the admin Incident Detail page show the Region value in the main selected/detail field by falling back to the saved form response when the incident table’s `district` column is empty, without breaking existing incident data.

1. Add a response-to-display mapping layer in `src/pages/admin/IncidentDetail.tsx`
- Create a small helper that reads `customResponses` and builds a lookup by:
  - custom field label
  - `system_field_key`
  - normalized label text
- Add a formatter for response values so select/radio/checkbox values display cleanly instead of raw JSON.

2. Use Region custom response as a fallback for the selected summary field
- Update the main “Region” display block (the selected field the user highlighted) so it resolves value in this order:
  1. `incident.district`
  2. matching form response for the Region field
  3. `"Not specified"`
- Keep the current database-backed behavior first, so existing incidents continue to render exactly as before when table data exists.

3. Keep the custom field section compatible
- Do not change submitted data or storage.
- Preserve the Custom Field Responses section, but prevent confusing duplication if the same Region value is already surfaced in the main summary area.
- Only suppress duplication when the summary field is using that response as its fallback source.

4. Keep PDF/export output consistent
- Update the incident export section in `src/pages/admin/IncidentDetail.tsx` so the exported “Region” line uses the same fallback logic as the on-screen detail card.
- This keeps admin screen and downloaded report aligned.

5. Match existing UI conventions
- Preserve the current card layout, labels, and typography.
- Only improve value resolution; no form-system replacement and no schema change.
- Continue showing clean title-cased text for Region values like `nugaal` -> `Nugaal`.

Technical details
- Files to update:
  - `src/pages/admin/IncidentDetail.tsx`
- Likely implementation shape:
  - derive `regionFallbackResponse` from `customResponses`
  - centralize `formatResponseValue(...)`
  - compute `resolvedRegionValue`
  - use `resolvedRegionValue` in both:
    - the main detail card
    - the export/PDF HTML template
- Compatibility rules:
  - no database migration
  - no changes to `incidents` inserts/updates
  - no changes to `incident_form_responses` structure
  - existing incidents with `district` populated keep precedence

Expected result
- The selected “Region” field on the admin Incident Detail page displays the saved Region from the custom/form response when the main incident record does not have it.
- Existing incident submissions remain intact.
- The UI no longer forces admins to look in “Custom Field Responses” to find the Region value when it should appear in the main selected field.
