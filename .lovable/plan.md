
Goal: update the existing system “Region” field so it behaves as a required dropdown in the Incident Report form builder, uses the provided selectable values, preserves the current `region` data binding, and improves usability with search.

Implementation

1. Update the Region system-field defaults at the data source
- Replace the current fallback `region` options in `src/lib/incidentFormConfig.ts`.
- Keep the system field key as `region` and keep `SYSTEM_FIELD_FORM_KEYS.region = "region"` unchanged.
- Set the dropdown options exactly to:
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
- Use stable option `value` strings so existing submission structure remains compatible.

2. Enforce dropdown behavior for the existing Region field in the builder
- In `src/pages/admin/IncidentFormBuilder.tsx`, keep explicit detection of `system_field_key === "region"` as `select`.
- Ensure the Region card always displays the dropdown/select type badge and never falls back to text/location UI.
- Preserve the current field label “Region” unless the admin edits it manually.
- Keep `is_required` unchanged so if Region was already required, it stays required.

3. Seed/persist option data for the existing Region system field
- When the Region field has no saved `options`, make the builder use the updated fallback option list.
- On first edit of any Region option label, persist the full options array into the existing field record so the builder becomes the source of truth afterward.
- Keep system-field option values locked to prevent breaking downstream reporting/submission compatibility.

4. Add searchable dropdown UX for Region in the public renderer
- Update `src/components/report/SystemFieldRenderer.tsx` so the `region` system field uses a searchable select/combobox pattern instead of a plain Radix select.
- Build it from the existing UI primitives already in the project:
  - `Popover`
  - `Command`
  - `CommandInput`
  - `CommandList`
  - `CommandItem`
- Keep the selected value stored in `formData.region` exactly as today.
- Use builder-managed localized labels when available, with fallback to the new default option list.

5. Preserve validation and submission behavior
- Do not change:
  - incident submission payload shape
  - `formData.region`
  - `incident_form_fields` schema
  - saved response structure
- Required validation should continue to rely on the existing `field.is_required` logic in `src/pages/Report.tsx`.
- Only the input control and option source change; submitted data remains mapped to the same Region field.

6. Align with current localization model
- Keep the field label editable from the builder.
- Allow English/Somali option labels through the existing inline options editor for system fields.
- If Somali labels are not yet customized, fall back safely to the default option labels until edited.

Files to update
- `src/lib/incidentFormConfig.ts`
- `src/pages/admin/IncidentFormBuilder.tsx`
- `src/components/report/SystemFieldRenderer.tsx`

Expected result
- The existing Region field is a dropdown, not a text input.
- It contains exactly the provided selectable Region values.
- Required behavior is preserved.
- The label remains “Region” unless changed elsewhere.
- The form still writes to the same `region` field in the current data structure.
- Users get a more user-friendly searchable Region selector.
