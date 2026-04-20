
## Plan: Make Public Ambassador Detail Modal Dynamic

Apply the same dynamic, ordered, label-aware rendering to the **public** Ambassador detail modals (the one on `/ambassadors/archive` and the embeddable `AmbassadorsArchiveSection`), matching what's already done for the admin modal.

### Changes

**1. Migration — expose `custom_data` to the public view**
The current `ambassadors_public` view doesn't include `custom_data`, so custom field answers can't reach the public modal. Recreate the view to add `custom_data` (only for `status = 'accepted'`, so no PII leak risk for unaccepted applicants).

```sql
CREATE OR REPLACE VIEW public.ambassadors_public
WITH (security_invoker = true) AS
SELECT id, full_name, city, region, photo_url, motivation, experience,
       occupation, education, status, reviewed_at, created_at, custom_data
FROM public.ambassador_applications
WHERE status = 'accepted';
```

**2. Shared renderer — `src/components/ambassadors/AmbassadorDetailFields.tsx` (new)**
Extract the same dynamic field-resolution logic used in the admin modal into a small reusable component:
- Read `application_form.fields` from `useAmbassadorsPageSettings()`.
- Sort by `sort_order`, filter `visible !== false`, skip fields already rendered in the header (`photo_url`, `full_name`).
- Resolve values: system → row column, custom → `custom_data[key]`.
- Resolve labels EN/SO via current language; resolve select/radio option labels.
- Layout: `textarea`/long fields (motivation/experience) → full-width block; others → 2-col grid tile with icon.
- Pick icons by system key (Calendar/Briefcase/GraduationCap/Mail/Phone/MapPin/Award) with a generic fallback for custom fields.
- Fallback to current hardcoded layout if settings haven't loaded.

**3. Wire it into both public modals**
- `src/pages/AmbassadorsArchive.tsx` — replace the hardcoded grid (lines ~367-… Joined/Status/Occupation/Education tiles + About/Experience blocks) with `<AmbassadorDetailFields ambassador={selected} />`. Keep the photo header and Active badge.
- `src/components/sections/AmbassadorsArchiveSection.tsx` — same swap inside its modal.

**4. Type update**
- Add `custom_data?: Record<string, any> | null` to the `Ambassador` type in both files (or import a shared type).

### Files touched
- `supabase/migrations/<new>.sql` — recreate `ambassadors_public` with `custom_data`
- `src/components/ambassadors/AmbassadorDetailFields.tsx` — new shared renderer
- `src/pages/AmbassadorsArchive.tsx` — use shared renderer in modal
- `src/components/sections/AmbassadorsArchiveSection.tsx` — use shared renderer in modal

No changes to the form editor, the public form, or admin views (already done previously).
