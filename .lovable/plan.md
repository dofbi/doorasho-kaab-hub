
## Plan: Editable Ambassadors Archive Page

Make the standalone `/ambassadors/archive` page (currently hardcoded hero text) editable from **Site Settings → Pages**.

### What becomes editable
- Hero badge, title, subtitle (EN + Somali)
- Hero background image, overlay color, overlay opacity
- Filter labels: search placeholder, "All regions" label, sort options visibility
- Empty-state message (EN + Somali)
- Page size (load-more increment, default 12)

### Implementation steps

1. **Seed a new `site_settings` row** via migration: key `page_ambassadors_archive` with default JSON (mirrors current hardcoded EN/SO strings).

2. **Extend `src/hooks/useSiteSettings.ts`**
   - Add `AmbassadorsArchivePageSettings` interface (hero + filters + page_size).
   - Add `useAmbassadorsArchivePageSettings()` hook.
   - Add it to the `SystemPageSettingsValue` union.

3. **Add editor `AmbassadorsArchivePageEditor`** inside `src/components/admin/settings/SystemPagesEditor.tsx`
   - Reuse the existing `BackgroundImageUploader` and EN/SO Tabs pattern from `AmbassadorsPageEditor`.
   - Cards: Hero (badge/title/subtitle/bg/overlay), Filter Labels, Display Options (page size slider, show/hide sort).
   - Save button → `updateMutation.mutateAsync({ settingKey: "page_ambassadors_archive", value })`.

4. **Register the new editor in the Pages tab** (`SystemPagesEditor`'s accordion/list of system pages) — add an "Ambassadors Archive" entry alongside the existing "Ambassadors" entry, with a `Users` icon.

5. **Wire `src/pages/AmbassadorsArchive.tsx`** to consume `useAmbassadorsArchivePageSettings()`
   - Replace the hardcoded hero with a `HeroSection` driven by settings (matches how `Ambassadors.tsx` does it).
   - Use settings for filter placeholders, empty-state text, and `PAGE_SIZE`.
   - Fall back to current hardcoded strings if settings aren't loaded yet (no UX regression).

### Files touched
- `supabase/migrations/<new>.sql` — INSERT default settings row
- `src/hooks/useSiteSettings.ts` — types + hook
- `src/components/admin/settings/SystemPagesEditor.tsx` — new editor + registration
- `src/pages/AmbassadorsArchive.tsx` — read settings, replace hardcoded strings

No schema changes (uses existing `site_settings` table). No new RLS needed (existing policies cover it). No impact on the page-builder `AmbassadorsArchiveSection` (that stays as-is for embedding inside other pages).
