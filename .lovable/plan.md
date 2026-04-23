
Goal: make the Incident Report form fully editable/localizable from the existing incident form builder instead of relying on hardcoded labels, placeholders, options, and validation copy in the public form.

Implementation plan

1. Audit and define which incident fields are still hardcoded
- Keep the existing `incident_form_fields` table and submission payload unchanged.
- Treat the current hardcoded system-field behavior in `src/components/report/SystemFieldRenderer.tsx` and `src/pages/Report.tsx` as the main gap:
  - hardcoded placeholders like location/description
  - hardcoded select option sources for incident type, region, and priority
  - hardcoded validation messages tied to fixed field keys
  - hardcoded step titles/defaults
- Preserve dynamic custom fields exactly as they work today.

2. Extend the existing incident builder UI so system fields are editable/localizable
- Update `src/pages/admin/IncidentFormBuilder.tsx` to let admins edit system fields in-context, not just custom fields.
- Reuse the same inline card workflow already present:
  - English/Somali label editing
  - English/Somali placeholder editing
  - English/Somali help text editing
  - required / visible toggles
  - reorder support
- Add inline option editing for system select fields too, so fields like incident type / region / priority can use builder-managed options instead of code constants.
- Keep system keys locked, but allow their presentation/content settings to be edited.

3. Make public rendering read builder data first, translations second
- Refactor `src/components/report/SystemFieldRenderer.tsx` so every system field uses:
  - `field.label` / `field.label_so`
  - `field.placeholder` / `field.placeholder_so`
  - `field.settings.helpText` / `field.settings.helpText_so`
  - `field.options` and localized option labels when present
- Keep translation-file strings only as fallback defaults when a field config is missing content.
- For select/radio-like system fields:
  - prefer builder options if configured
  - fall back to current hardcoded option lists only for backward compatibility

4. Move validation/display copy away from fixed hardcoded assumptions
- Update `src/pages/Report.tsx` validation logic so required-field errors for system fields can use the field’s localized label instead of only fixed translation keys.
- Keep special validation rules that are genuinely business-critical:
  - GPS/location requirements already defined by project rules
  - minimum description/location lengths where still needed
- Show friendly localized generic messages based on the active field label, with translation fallback for shared phrases like “is required”.

5. Preserve existing incident submission schema and response storage
- Do not change:
  - `incidents` insert structure in `src/pages/Report.tsx`
  - `incident_form_responses` saving logic in `src/hooks/useIncidentForm.ts`
  - field IDs, system keys, or stored answer shape
- Map edited system-field presentation only to UI, not database column names.

6. Improve localization consistency across builder and public form
- Ensure Somali/English switching behaves the same for:
  - labels
  - placeholders
  - help text
  - select/radio option labels
  - page-break step labels
- Verify the builder uses the same bilingual editing pattern already used elsewhere in the app.

7. Backward compatibility safeguards
- If a system field has no builder-managed options/content yet:
  - keep current fallback values from translations/hardcoded arrays
- If a system field already exists in the database:
  - render it without requiring a migration
- Avoid introducing any schema change unless inspection during implementation proves a missing column is blocking localization.

Files to update
- `src/pages/admin/IncidentFormBuilder.tsx`
- `src/components/report/SystemFieldRenderer.tsx`
- `src/pages/Report.tsx`
- possibly `src/hooks/useIncidentForm.ts` only for stronger typing/helpers if needed
- `src/i18n/translations/en.json`
- `src/i18n/translations/so.json` only for fallback/shared validation strings, not for field-specific hardcoded form content

Expected result
- Admin can localize and edit the Incident Report form from the existing builder.
- Public incident form labels/placeholders/options no longer depend on hardcoded UI text.
- Incident submission behavior and saved data remain unchanged.
- The form becomes easier to maintain, bilingual, and fully builder-driven while keeping technical compatibility.

Technical notes
- No new form builder.
- No rebuild of the incident form system.
- No change to submitted data model.
- Prefer configuration-driven rendering over hardcoded switch-case copy.
- Keep translation JSON as fallback/shared UI language, not as the primary source for editable form field content.
