
Add an optional image upload field to the Ambassador application form (e.g. a profile photo or supporting image), uploaded to Supabase Storage and stored as a URL on the application row.

## Changes

### 1. Database (migration)
Add a nullable column to `ambassador_applications`:
- `photo_url text` — public URL of the uploaded image.

### 2. Storage
Reuse the existing public `content-files` bucket (already used by `ImageUploadButton`). Files go under the `ambassadors/` folder.

Add a permissive RLS policy on `storage.objects` so anonymous users can upload to `content-files/ambassadors/*` (public form, no auth):
- INSERT policy: bucket_id = 'content-files' AND (storage.foldername(name))[1] = 'ambassadors'

(Reads already work because the bucket is public.)

### 3. Form (`src/components/ambassadors/AmbassadorApplicationForm.tsx`)
- Add `photo_url` to `FormState` and Zod schema (optional URL, max 500 chars).
- Add a new "Photo (optional)" field with:
  - File input (image/*, max 5MB)
  - Upload to `content-files/ambassadors/{uuid}.{ext}` via `supabase.storage`
  - Show a small preview thumbnail + "Remove" button once uploaded
  - Loading spinner during upload
- Include `photo_url` in the insert payload.
- Bilingual labels (EN/SO).

### 4. Admin visibility
Out of scope here — no admin review UI exists yet for `ambassador_applications`. The image URL is stored and ready for a future admin view.

## Files touched
- `supabase/migrations/<new>.sql` — add `photo_url` column + storage RLS policy
- `src/components/ambassadors/AmbassadorApplicationForm.tsx` — upload UI + submit

No changes to `Ambassadors.tsx` or `useSiteSettings.ts`.
