## Goal
Allow admins to edit any field of an Ambassador Application directly from the detail dialog at `/admin/ambassador-applications`.

## Approach
Add an "Edit" mode to the existing view dialog in `src/pages/admin/AmbassadorApplications.tsx`. Reuse the dynamic-form metadata (`application_form.fields` from `useAmbassadorsPageSettings`) so every system field and custom field becomes editable, matching whatever the admin configured in the form builder.

## Changes

### 1. `src/pages/admin/AmbassadorApplications.tsx`
- Add an **Edit** button (pencil icon) in the dialog header next to the status badge, plus an edit action in the table row.
- Add `isEditing` state and `draft` state seeded from `viewApp`. While editing, replace `DynamicSubmissionView` with a new `DynamicSubmissionEdit` component that renders the appropriate input per field type:
  - `text` / `email` / `tel` → `<Input>`
  - `number` → `<Input type="number">`
  - `textarea` → `<Textarea>`
  - `select` / `radio` → `<Select>` / `<RadioGroup>` using `field.options`
  - `checkbox` (multi) → checkbox list; single boolean → `<Switch>`
  - `photo_url` → existing image preview + upload button (reuse the `content-files` storage path used on submit)
- System fields write to their column (`full_name`, `email`, `phone`, `age`, `city`, `region`, `education`, `occupation`, `availability`, `social_media`, `motivation`, `experience`, `photo_url`). Non-system fields write into the `custom_data` JSONB object.
- Add an `updateMutation` that does `supabase.from("ambassador_applications").update({ ...systemPatch, custom_data: mergedCustomData }).eq("id", viewApp.id)`, invalidates `["ambassador-applications"]`, updates local `viewApp`, exits edit mode, and toasts success/error.
- Show **Save** / **Cancel** buttons in the dialog footer while editing; hide Accept/Reject/Reset/Delete buttons in that mode to avoid confusion.

### 2. Photo replacement (optional, same flow as public form)
- When the admin picks a new image, upload to the `content-files` bucket under `ambassador-photos/<app_id>/<timestamp>-<filename>` and set `photo_url` to the public URL. Old photo cleanup mirrors the existing `deleteMutation` logic (best-effort).

## Out of scope
- No DB schema changes — `ambassador_applications` already has all system columns and a `custom_data` JSONB.
- No new RLS policies — admin update access already exists (the current `statusMutation` and `markReadMutation` both call `.update()` successfully).
- Public application form, listing, CSV export, and duplicate-attempts UI are unchanged.
