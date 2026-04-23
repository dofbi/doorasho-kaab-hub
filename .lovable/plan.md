
Goal: make the admin Incident Detail page actually show the saved custom Region response inside the main selected “Region” field when `incident.district` is empty, while hiding the duplicate custom response row and keeping export output aligned.

1. Wire the existing fallback value into the visible Region detail field
- Update `src/pages/admin/IncidentDetail.tsx` so the on-screen “Region” block renders `resolvedRegionValue` instead of reading directly from `incident.district`.
- Keep the current precedence exactly:
  1. `incident.district`
  2. matching custom response for Region
  3. `"Not specified"`

2. Keep the fallback scoped to Region only
- Do not apply this behavior to Federal State/Region, City, or other summary fields.
- Continue matching the fallback response from `customResponses` using the existing lookup strategy:
  - `system_field_key`
  - field label
  - normalized label text
- Preserve compatibility with existing incidents where `district` is already populated.

3. Hide the duplicate Region row from Custom Field Responses only when promoted
- Change the Custom Field Responses UI to render `visibleCustomResponses` instead of the raw `customResponses.filter(...)`.
- This removes duplicate Region display only when the main Region field is using the custom-response fallback.
- Keep all other non-system custom responses visible exactly as before.

4. Keep exported/printed incident details consistent
- Preserve the existing export/PDF logic that already uses `resolvedRegionValue` and `visibleCustomResponses`.
- Verify the exported “Region” line matches the on-screen Region field so admins see the same value in both places.

5. Preserve current formatting and layout
- Keep the existing card structure, labels, spacing, and typography unchanged.
- Continue using the current formatting helpers so Region values display cleanly and title-cased where appropriate, instead of raw JSON or unformatted strings.

Technical details
- File to update:
  - `src/pages/admin/IncidentDetail.tsx`
- Targeted change:
  - replace the current on-screen Region rendering from:
    - direct `incident.district` usage
  - to:
    - `resolvedRegionValue`
- Keep in place:
  - `responseLookup`
  - `formatResponseValue(...)`
  - `formatDisplayText(...)`
  - `regionFallbackResponse`
  - `visibleCustomResponses`
- No database migration
- No schema changes
- No changes to incident submission or storage

Expected result
- The selected “Region” field on the admin Incident Detail page shows the saved custom Region response when the incident record has no `district`.
- The Region value no longer appears twice when it is promoted into the selected field.
- Existing incidents with a populated `district` continue to behave exactly as before.
- Export/PDF output stays consistent with the admin detail page.
