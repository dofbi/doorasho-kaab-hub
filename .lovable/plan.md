
Convert the "Incident Type" field from a grid of toggle buttons to a Select dropdown (matching the pattern already used for `priority` and `region`).

## Change
In `src/components/report/SystemFieldRenderer.tsx`, replace the `case "incident_type"` button grid (lines 178–204) with a `<Select>` component:

- Value bound to `formData.incidentType`
- `onValueChange` updates `formData.incidentType`
- Placeholder: `t('report.form.selectType')` (fallback to existing key if available, otherwise reuse `t('report.form.selectPriority')`-style key — will check translations and use `report.form.selectIncidentType` or add fallback string)
- Options: map over existing `incidentTypeValues` array, label via `t(\`report.types.${type}\`)`
- Keep the required-asterisk Label and error message logic unchanged

No other files affected. Translations for type labels already exist (`report.types.*`).
