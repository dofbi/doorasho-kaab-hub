
Goal: make the existing Region system field behave as a dropdown/select and use the exact selectable values the user provided.

Implementation

1. Update the Region option source
- Replace the current `FALLBACK_REGION_OPTIONS` in `src/lib/incidentFormConfig.ts`.
- Set the Region options exactly to:
  - Awdal
  - Bakool
  - Banaadir
  - Bari
  - Bay
  - Galguduud
  - Gedo
  - Hiiraan
  - Jubbada Dhexe
  - Jubbada Hoose
  - Mudug
  - Nugaal
  - Sanaag
  - Shabeellaha Dhexe
  - Shabeellaha Hoose
  - Sool
  - Togdheer
  - Woqooyi Galbeed
  - Saaxil
  - Selal
  - Haylaan
  - Karkaar
  - Raascaseyr
  - Cayn
  - Maroodijeex
- Keep stable option `value` strings derived from these entries so the existing form data shape stays compatible.

2. Keep Region locked to dropdown behavior in the builder
- In `src/pages/admin/IncidentFormBuilder.tsx`, preserve explicit handling for `system_field_key === "region"` so it always renders as `select`.
- Ensure the builder card shows the field type as Dropdown/Select, not text or location.
- Continue using the existing inline option editor so admins can later localize labels without changing stored values.

3. Ensure the public incident form uses the same dropdown options
- Keep `src/components/report/SystemFieldRenderer.tsx` using `getSystemFieldOptions(field)` for the `region` system field.
- This guarantees the public Region input stays a dropdown and immediately reflects the updated list.

4. Preserve compatibility
- Do not change:
  - `system_field_key: "region"`
  - `SYSTEM_FIELD_FORM_KEYS.region`
  - `formData.region`
  - submission payload structure
  - required-field behavior
- Only the Region field’s option list and enforced select behavior are updated.

Expected result
- The existing Region field is a dropdown/select field.
- It contains exactly the provided selectable values.
- Existing incident form structure and saved data remain compatible.
- Admins still manage Region from the current incident form builder rather than a new form system.

Files to update
- `src/lib/incidentFormConfig.ts`
- `src/pages/admin/IncidentFormBuilder.tsx` (only if any fallback/type badge logic still needs tightening)
- `src/components/report/SystemFieldRenderer.tsx` (only if verification shows any hardcoded Region behavior remains)
