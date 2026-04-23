
Goal: make the selected Region system field use a searchable dropdown in the public incident report form, while keeping its existing data mapping and admin configurability intact.

1. Add a searchable select UI path for the selected Region system field
- Update `src/components/report/SystemFieldRenderer.tsx` so the `region` system field no longer uses the plain Radix `Select`.
- Replace it with a searchable combobox pattern built from existing shared UI primitives already in the project:
  - `Popover`
  - `Command`
  - `CommandInput`
  - `CommandList`
  - `CommandItem`
- Keep the selected value writing to `formData.region` exactly as it does today.

2. Keep labels, placeholder text, and options driven by the field record
- Continue using the admin-configured field content already supported by the current implementation:
  - `label` / `label_so`
  - `placeholder` / `placeholder_so`
  - `helpText` / `helpText_so`
  - `field.options`
- Use the current fallback region options only when no saved options exist.
- Ensure search matches what the user sees, using localized option labels.

3. Scope the searchable behavior to this field only
- Apply the searchable combobox behavior to the selected `region` system field only.
- Leave other system dropdowns such as Incident Type, Priority, and Federal State/Region unchanged unless explicitly requested later.
- Preserve current required-state styling, validation messages, and spacing.

4. Preserve submission and validation behavior
- Keep `Report.tsx` and the existing submission payload logic unchanged unless a tiny compatibility adjustment is needed.
- The field must still:
  - render only when active
  - honor required validation
  - submit the same stored option `value`
  - remain compatible with existing incident save logic

5. Keep accessibility and mobile behavior solid
- Use a button/combobox trigger with clear selected-state text.
- Support keyboard filtering and selection through the existing command menu primitives.
- Keep the popover width aligned to the field width and usable on mobile.

Technical details
- Primary file to update:
  - `src/components/report/SystemFieldRenderer.tsx`
- Shared primitives already available:
  - `src/components/ui/command.tsx`
  - `src/components/ui/popover.tsx`
- Likely implementation shape:
  - derive `regionFieldOptions = resolveOptions(regionOptions)`
  - derive selected label from the stored option value
  - render a `Popover` trigger instead of `SelectTrigger`
  - filter via `CommandInput`
  - set `formData.region` from selected `CommandItem`
- No database migration
- No schema changes
- No change to stored incident column mapping

Expected result
- On the public report form, the Region field opens a searchable dropdown so users can quickly find a region by typing.
- The field still uses admin-managed labels/placeholders/options.
- Existing saved values, validation, and submission behavior continue to work exactly as before.
