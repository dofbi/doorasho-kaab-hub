
Goal: make the Incident Report Form builder correctly reflect these system fields in-context:
- Federal State/Region should behave as a dropdown/select field
- Evidence/Photos should behave as an image/file upload field

What to update

1. Fix system-field type detection in the builder
- Update the inline type inference in `src/pages/admin/IncidentFormBuilder.tsx` so:
  - `region` is recognized as a select/dropdown system field
  - `evidence_files` is recognized as a file/image upload field
- Expand the builder’s editable type model beyond the current simplified set so system fields can display the right type instead of being flattened into generic text/location.

2. Add proper builder type support for file/image fields
- Extend the builder type options and mapping logic so file-based system fields are represented clearly.
- Treat `evidence_files` as a file/image upload field in the builder card:
  - show the correct type label/badge
  - keep the underlying system key unchanged
  - preserve current submission/storage behavior

3. Preserve select behavior for region
- Keep `region` tied to its existing option list from `getSystemFieldOptions` in `src/lib/incidentFormConfig.ts`.
- Ensure the builder card for the region system field shows the options editor and dropdown semantics, not a text/location type.
- Continue allowing bilingual option-label editing without changing stored option values.

4. Keep public form rendering unchanged where already correct
- The public renderer in `src/components/report/SystemFieldRenderer.tsx` already treats:
  - `region` as a `Select`
  - `evidence_files` as a file/image upload area
- Verify the builder changes align with this existing public behavior rather than changing submission logic.

5. Improve UI clarity in the builder
- Update field badges/labels in `src/pages/admin/IncidentFormBuilder.tsx` so admins immediately see:
  - Region = Dropdown / Select
  - Evidence/Photos = Image Upload or File Upload
- Keep the current inline editing workflow and avoid modal-based editing.

6. Preserve compatibility
- Do not change:
  - `system_field_key`
  - submission payload
  - storage bucket flow for evidence uploads
  - existing saved form data
- This is only a builder UX/type-classification correction.

Files to update
- `src/pages/admin/IncidentFormBuilder.tsx`
- optionally `src/lib/incidentFormConfig.ts` if a small shared helper is needed for clearer system-field type classification

Expected result
- Federal State/Region appears in the builder as a dropdown/select field.
- Evidence/Photos appears in the builder as an image/file upload field.
- Admins can still edit bilingual option labels for region.
- Existing incident data model and uploads remain intact.

Technical notes
- Current issue source: the builder’s `BuilderFieldType` and `inferInlineFieldType()` are too limited and currently classify some system fields inaccurately.
- Best fix: introduce explicit handling for `evidence_files` and keep `region` in the select bucket, while leaving rendering/storage logic untouched.
