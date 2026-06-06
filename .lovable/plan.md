## Goal
Replace the manual "Logo URL" text-only input on the Header tab of Site Settings with the same input plus an **Upload** button, so admins can upload a logo directly instead of pasting a URL.

## Changes

### `src/pages/admin/SiteSettings.tsx`
- Import the existing `ImageUploadButton` from `@/components/admin/section-editors/ImageUploadButton`.
- Wrap the Logo URL `<Input>` (around line 282) in a flex row with `ImageUploadButton` beside it:
  - `folder="branding"` → uploads to `content-files` bucket under `images/branding/...`.
  - `onUploaded={(url) => setHeaderSettings({ ...headerSettings, logo_url: url })}`.
  - Label: `Upload`.
- Keep the text input editable so admins can still paste a URL or clear it.

### Optional (apply same pattern if desired)
- Favicon URL field (line 1015) — same upload button.
- If a footer logo field exists, wire it the same way.

## Out of scope
- No new bucket, no DB migration, no RLS changes. `content-files` bucket and `ImageUploadButton` already exist and are used by section editors.
