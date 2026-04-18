
## Goal
Add an "Ambassadors Archive" section type that admins can drop into any system page (Home, etc.) from `/admin/site-settings`. It will render a compact, beautiful grid of accepted ambassadors — same style as the `/ambassadors/archive` page in the screenshot — with optional search/filter and a "View all" link.

## Files to create

1. **`src/components/sections/AmbassadorsArchiveSection.tsx`** (public renderer)
   - Fetches from `ambassadors_public` view via `useQuery` (same as `AmbassadorsArchive.tsx`).
   - Renders the section title/content, then a responsive card grid (1/2/3/4 cols) using the same card design as the archive page (photo, name, city/region, short motivation, "Active" badge, Joined year, "View Details" button).
   - Settings-driven options:
     - `limit` (default 8) — how many to show
     - `show_search` (bool, default false)
     - `show_region_filter` (bool, default false)
     - `show_view_all` (bool, default true) — link to `/ambassadors/archive`
     - `columns` (2/3/4, default 4)
   - Reuses the same Dialog details modal pattern.
   - Bilingual via `useLanguage`.

2. **`src/components/admin/section-editors/AmbassadorsArchiveEditor.tsx`** (admin settings editor)
   - Inputs for: limit (number), columns (select), show_search (switch), show_region_filter (switch), show_view_all (switch), view_all_label / view_all_label_so.
   - Follows pattern of existing simple editors (e.g. `RecentNewsEditor`).

## Files to update

3. **`src/components/sections/index.ts`** — export `AmbassadorsArchiveSection`.
4. **`src/components/sections/SectionRenderer.tsx`** — add `case 'ambassadors_archive'`.
5. **`src/components/admin/section-editors/index.ts`** — export `AmbassadorsArchiveEditor`.
6. **`src/components/admin/settings/SystemPageSectionManager.tsx`**
   - Import `Award` (or `UserCheck`) icon.
   - Add `{ value: "ambassadors_archive", label: "Ambassadors Archive", icon: Award }` to `SECTION_TYPES`.
   - Wire `AmbassadorsArchiveEditor` into the editor switch (same place other editors are mounted — will inspect lines 200-500 during implementation).
7. **`src/components/admin/settings/FilteredSystemPageSectionManager.tsx`** — if it has its own allow-list per page, include `ambassadors_archive` for relevant pages (Home at minimum).

## Notes
- No DB changes — `ambassadors_public` view already exists.
- No new route — links to existing `/ambassadors/archive`.
- Card markup, animations, and modal are lifted directly from `AmbassadorsArchive.tsx` to keep visual consistency with the screenshot.
