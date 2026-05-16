# Store uploaded images under an `images/` folder

Route every new image upload into the `images/` folder inside the existing public `content-files` Supabase Storage bucket. Public URLs will look like:

`https://xclymrsgvnenmdndratd.supabase.co/storage/v1/object/public/content-files/images/<file>`

No new bucket, no DB migration, no RLS changes — the bucket is already public and write policies already cover authenticated admins.

## What changes

Update the upload helpers and any inline upload calls to use the `images/` prefix (optionally with a subfolder like `images/events/`, `images/sections/`, `images/news/` for organization).

Files to edit:
- `src/components/admin/section-editors/ImageUploadButton.tsx` — change default `folder` from `sections` to `images/sections`, so all section-editor uploads (events, hero, gallery, etc.) land in `images/...`.
- `src/components/admin/RichTextEditor.tsx` — change inline article image path from `news-images/...` to `images/news/...`.
- Any other component that calls `supabase.storage.from("content-files").upload(...)` directly with a non-`images/` path — search and update to use the `images/` prefix.

## Out of scope

- Existing images already uploaded to `content-files/sections/...`, `content-files/news-images/...`, etc. stay where they are and keep working. We do NOT migrate or move old files (their URLs are stored in many DB rows).
- No change to bucket name, visibility, or RLS.
- No change to the `evidence`, `avatars`, or `course-media` buckets.

## Verification

1. Upload an event image from the Events Carousel editor → confirm the resulting URL contains `/content-files/images/...`.
2. Upload an inline image in the Rich Text editor → confirm URL contains `/content-files/images/news/...`.
3. Confirm previously uploaded images still render on the public site.
