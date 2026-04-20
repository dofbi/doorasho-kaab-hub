
The user wants the admin "Ambassador Application" details modal (in `src/pages/admin/AmbassadorApplications.tsx`) to:
1. Display custom field submissions using their **configured labels** (not raw keys), localized.
2. Respect the **drag-to-reorder sort** from the form editor — both system and custom fields should appear in the modal in the order admins set in Site Settings.

Currently the modal hardcodes system fields in a fixed order and dumps `custom_data` as raw `key: value` pairs.

## Plan

**File: `src/pages/admin/AmbassadorApplications.tsx`**

1. Read the form config via `useAmbassadorsPageSettings()` to get `application_form.fields` (already typed).
2. Build an ordered render list:
   - Sort `fields` by `sort_order`, filter `visible !== false`.
   - For each field, resolve the value:
     - System fields → from the application row column (`a[field.key]`, e.g. `email`, `phone`, `motivation`, `photo_url`).
     - Custom fields → from `a.custom_data?.[field.key]`.
   - Resolve label using current language (`label_so` when SO, else `label`); fallback to `label` then `key`.
3. Render in the modal:
   - Keep the **header block** (photo + name + age + submitted date) as-is.
   - Replace the hardcoded `InfoRow` grid + Motivation/Experience/Additional sections with **one ordered renderer** that picks layout per field type:
     - `textarea` / long text (motivation, experience) → full-width block with label + whitespace-pre-wrap value.
     - `photo` → already shown in header; skip in the grid.
     - `select` / `radio` → resolve option label (EN/SO) from `field.options` instead of raw value.
     - `checkbox` (boolean) → "Yes / No".
     - everything else → compact `InfoRow` (icon + label + value) in a 2-col grid.
   - Pick an icon per system field key (Mail/Phone/MapPin/Calendar/etc.); use a generic icon (e.g. `CircleDot`) for custom fields.
4. Keep the status badge, action buttons (Accept/Reject/Reset/Delete) and delete dialog unchanged.
5. Fallback: if settings haven't loaded, fall back to the current hardcoded layout so the modal never breaks.

No DB changes. No changes to the editor or the public form. Only the admin details modal is touched.

### Files touched
- `src/pages/admin/AmbassadorApplications.tsx` — dynamic, ordered, label-aware rendering of submissions in the details modal.
