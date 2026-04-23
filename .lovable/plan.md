
Goal: make the built-in incident system fields in the Form Builder actually customizable, so edits made in admin are reflected in the public report form instead of being overridden by hardcoded defaults.

1. Make system-field admin edits persist without being auto-reset
- Update `src/pages/admin/IncidentFormBuilder.tsx` so the location-field normalization only fixes legacy key mismatches once, without continually forcing labels/options back to hardcoded values.
- Keep the key migration behavior that maps old system keys correctly:
  - legacy `region` -> `federal_state_region`
  - legacy `district` -> `region`
- Preserve protection for true field identity (`system_field_key`, system wiring), but stop overwriting admin-managed content such as:
  - label / label_so
  - placeholder / placeholder_so
  - help text / helpText_so
  - active / required
  - selectable options where appropriate

2. Use system field configuration from the database in the public form
- Update `src/components/report/SystemFieldRenderer.tsx` so system fields read their visible configuration from the `field` record first, rather than relying on hardcoded label and placeholder overrides.
- Keep the system behavior bindings intact:
  - incident type still writes to `formData.incidentType`
  - priority still writes to `formData.priority`
  - region still writes to `formData.region`
  - etc.
- Continue using built-in validation/state logic, but let the admin-defined field content drive what users see.

3. Make select-type system fields truly customizable
- Replace the hardcoded option arrays in `SystemFieldRenderer` with `field.options` whenever they exist for configurable system selects:
  - Incident Type
  - Priority
  - Federal State/Region
  - Region
- Keep safe fallback defaults only when a system field has no stored options, so existing forms do not break.
- Render localized option labels from stored option data (`label` / `label_so`) instead of always using translation keys or fixed text.

4. Respect customized placeholders and helper copy for system fields
- Ensure the public form uses `placeholder`, `placeholder_so`, and help text from the builder for supported system inputs/selects.
- Remove current hardcoded placeholder overrides where they block admin changes.
- Preserve special-purpose instructional text only where it is functional rather than editorial, such as GPS/browser capability messaging and upload constraints.

5. Keep system-only mechanics protected
- Do not make system fields behave like arbitrary custom fields internally.
- Continue preventing changes that would break submission mapping, including:
  - system field key rewiring
  - replacing special renderers for GPS, files, anonymous toggle, and contact fields
- The customization should affect presentation/configuration, not the underlying data model or insert logic.

6. Keep validation and submission compatible
- Leave `src/pages/Report.tsx` submission and validation mappings intact so incidents still save into the existing incident columns exactly as before.
- Verify that required/hidden system fields continue to influence:
  - step rendering
  - validation
  - submission payloads
- No database schema changes and no migration required.

Technical details
- Files to update:
  - `src/pages/admin/IncidentFormBuilder.tsx`
  - `src/components/report/SystemFieldRenderer.tsx`
  - possibly `src/pages/Report.tsx` only if small compatibility adjustments are needed for visibility/validation behavior
- Keep:
  - `is_system_field`
  - `system_field_key`
  - existing `formData` property mappings
  - current incident insert structure in `Report.tsx`
- Change:
  - remove UI-content hardcoding that overrides admin-configured system fields
  - use `field` database values as the source of truth for system field presentation

Expected result
- Admins can customize built-in/system fields from the Incident Form Builder.
- Changes to system-field labels, placeholders, help text, required/visible state, and supported dropdown options show up on the public report form.
- System fields still save into the correct incident columns and keep all existing workflow behavior.
