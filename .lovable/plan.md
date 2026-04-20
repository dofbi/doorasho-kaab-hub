
## Plan: Make Ambassador Application Form Editable

The "Ambassador Application Form" (rendered by `src/components/ambassadors/AmbassadorApplicationForm.tsx`) is currently hardcoded — fields, labels, placeholders, and validation are baked into the component. Make it admin-editable from **Site Settings → Pages → Ambassadors**.

### What becomes editable

**Form-level**
- Form title + subtitle (EN/SO)
- Submit button label (EN/SO)
- Success message (EN/SO)

**Field-level** (per field)
- Label (EN/SO)
- Placeholder (EN/SO)
- Help text (EN/SO, optional)
- Required toggle
- Visible toggle
- Sort order (drag to reorder)
- For select/radio fields: option list with EN/SO labels

System fields (name, email, phone, city, region, age, motivation, etc.) can be toggled visible/required and have their labels edited, but cannot be deleted. Admins can also add custom fields (text, textarea, select, checkbox).

### Implementation steps

1. **Extend `page_ambassadors` setting** — add a new `application_form` block to the existing `AmbassadorsPageSettings` JSON (no new settings row needed):
   ```
   application_form: {
     title, title_so, subtitle, subtitle_so,
     submit_label, submit_label_so,
     success_message, success_message_so,
     fields: [
       { key, type, label, label_so, placeholder, placeholder_so,
         help_text, help_text_so, required, visible, sort_order,
         is_system, options?: [{value, label, label_so}] }
     ]
   }
   ```
   Seed defaults via migration mirroring the current hardcoded fields.

2. **Update `useSiteSettings.ts`** — extend `AmbassadorsPageSettings` interface with `application_form` types (`ApplicationFormSettings`, `ApplicationFormField`, `ApplicationFormFieldOption`).

3. **New admin editor** `AmbassadorFormEditor.tsx` (under `src/components/admin/settings/`)
   - Reuse the existing `FormFieldEditor` pattern from the incident form builder where possible.
   - Top section: form title/subtitle/submit/success message (EN+SO tabs).
   - Field list: drag-to-reorder (dnd-kit, already in project), per-field accordion with EN/SO inputs, required/visible switches, options editor for select fields, "Add custom field" button.
   - Wire into `AmbassadorsPageEditor` inside `SystemPagesEditor.tsx` as a new card/section "Application Form".

4. **Refactor `AmbassadorApplicationForm.tsx`**
   - Read fields from `useAmbassadorsPageSettings().application_form`.
   - Render fields dynamically based on type (text/email/tel/textarea/select/checkbox/radio).
   - Build Zod schema dynamically from visible+required fields.
   - Keep existing submit logic (`ambassador_applications` insert) intact — store custom field values in a JSONB `custom_data` column.
   - Fall back to current hardcoded fields if settings haven't loaded (no UX regression).

5. **DB migration** — add nullable `custom_data jsonb` column to `ambassador_applications` for storing custom field values; seed default `application_form` JSON into the existing `page_ambassadors` row.

### Files touched
- `supabase/migrations/<new>.sql` — UPDATE `page_ambassadors` + ADD `custom_data` column
- `src/hooks/useSiteSettings.ts` — extend types
- `src/components/admin/settings/AmbassadorFormEditor.tsx` — new
- `src/components/admin/settings/SystemPagesEditor.tsx` — register editor inside Ambassadors page
- `src/components/ambassadors/AmbassadorApplicationForm.tsx` — dynamic rendering
- (admin view of submissions in `src/pages/admin/AmbassadorApplications.tsx` — display `custom_data` if present)

No RLS changes needed. Existing submissions remain valid (custom_data is nullable).
