
Add a new reusable **Polling Station Map** page-builder section that mirrors the finder UI from `/voter-guide` (header + List/Map toggle + Region/City filters + search + Use GPS + map with markers/legend/station counter). Admins can add it to any page (system or custom) via the section manager.

### What gets built

**1. New section component** — `src/components/sections/PollingStationFinderSection.tsx`
- Extracts the finder block from `VoterGuide.tsx` (lines ~266–650 area: header, view tabs, region/city dropdowns, search input with suggestions, Use GPS, distance filter, list/map view) into a self-contained section.
- Fetches `polling_stations` via the same query as VoterGuide.
- Lazy-loads existing `PollingStationMap`.
- Reads optional `settings`: `default_view` ("list"|"map"), `show_filters` (bool), `show_search` (bool), `show_gps` (bool), `show_distance` (bool), `max_top_items` (number, default 5 for region/city dropdowns), `default_region`, `default_city`.

**2. New section editor** — `src/components/admin/section-editors/PollingStationFinderEditor.tsx`
- Toggles for: show region/city filters, show search, show GPS button, show distance slider.
- Select for default view (list/map).
- Number input for "Top N regions/cities to show" (default 5).
- Optional default region & city pre-selection.

**3. Wiring**
- `src/components/sections/index.ts` — export `PollingStationFinderSection`.
- `src/components/sections/SectionRenderer.tsx` — add `case 'polling_station_finder'`.
- `src/components/admin/section-editors/index.ts` — export new editor.
- `src/components/admin/settings/SystemPageSectionManager.tsx` — add to `SECTION_TYPES` array with `MapPin` icon and to the `renderEditor` switch.
- Same registration in `src/components/admin/SectionWidgetManager.tsx` if it has a parallel registry (will check during implementation).

**4. VoterGuide cleanup (optional, safe)**
- Leave the existing inline finder on `/voter-guide` intact (don't break current page). Admins can later remove the hardcoded finder once they've added the new section. No behavior change unless requested.

### How it appears to admins
In Admin → Site Settings → Pages → (any page) → Additional Sections, a new option **"Polling Station Finder"** (icon: MapPin) appears in the dropdown alongside Documents, Checklist, etc. Adding it renders the full finder UI on the public page. Standard edit/delete/reorder/visibility controls work automatically (they're built into `SystemPageSectionManager`).

### Files to change
- NEW `src/components/sections/PollingStationFinderSection.tsx`
- NEW `src/components/admin/section-editors/PollingStationFinderEditor.tsx`
- EDIT `src/components/sections/index.ts`
- EDIT `src/components/sections/SectionRenderer.tsx`
- EDIT `src/components/admin/section-editors/index.ts`
- EDIT `src/components/admin/settings/SystemPageSectionManager.tsx`
