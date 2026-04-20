
Add "Page Break" as a new field type in the Ambassador Application form admin editor. Public form stays as one long page (page breaks are ignored at render time for now).

## Changes

### 1. `src/hooks/useSiteSettings.ts`
Extend the field type union:
```ts
export type ApplicationFormFieldType =
  | "text" | "email" | "tel" | "number" | "textarea"
  | "select" | "checkbox" | "radio" | "photo"
  | "page_break";
```

### 2. `src/components/admin/settings/AmbassadorFormEditor.tsx`
- Add **"Add Page Break"** button next to the existing "Add Custom Field" button. Inserts a field like:
  ```ts
  { key: `page_break_${Date.now()}`, type: "page_break",
    label: "Page Break", label_so: "Bog Cusub",
    required: false, visible: true, is_system: false,
    sort_order: nextOrder, options: [] }
  ```
- In the sortable list render, detect `type === "page_break"` and render a **distinct dashed separator row** instead of the normal field accordion:
  - Drag handle (still reorderable)
  - Label "── Page Break ──" with a small badge
  - Delete button only (no label/options/required/visible editors)
- Exclude `page_break` from the regular Field Type dropdown (only addable via dedicated button) to prevent admins from converting a real field into a separator.

### 3. `src/components/ambassadors/AmbassadorApplicationForm.tsx`
- One-line filter so page breaks don't render as form inputs:
  ```ts
  const renderableFields = visibleFields.filter(f => f.type !== "page_break");
  ```
- No wizard, no validation changes, no submit changes.

## Not changed
- DB schema, RLS, migrations (uses existing JSONB `application_form.fields`)
- Submit logic, photo upload, autosave, admin submissions, CSV export
- Public `/ambassador-application` page layout

## Files touched
- `src/hooks/useSiteSettings.ts`
- `src/components/admin/settings/AmbassadorFormEditor.tsx`
- `src/components/ambassadors/AmbassadorApplicationForm.tsx`
