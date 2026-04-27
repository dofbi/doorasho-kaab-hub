## Goal

Make the Region dropdown in the Users admin page (Add dialog, Edit dialog, and the Region filter at the top of the table) display **only the canonical regions managed in Admin → Site Settings → Locations**. Stop merging in extra region values pulled from polling stations.

## Changes

**File: `src/pages/admin/Users.tsx`**

1. Remove the `mergeRegions(...)` helper.
2. Replace `regions` and `editRegions` (currently merged from polling stations) with a single derived list built directly from `regionOptions` (from `useLocationOptions()`):
   - Sorted by `sort_order` (already pre-sorted by the hook), trimmed, de-duplicated by lowercase value.
3. Use this same canonical list in:
   - The Add Team Member dialog Region select (line ~820).
   - The Edit Team Member dialog Region select (line ~960).
   - The Region filter at the top of the Users table (the `<Select>` paired with the existing Federal State filter), so it stays consistent.
4. Keep the polling-station list filtered by Federal State + Region as it is — only the *region option list* changes, not the station filtering logic.
5. Keep bilingual labels (EN / SO) rendered exactly as they are today via `regionOptions[i].label_en` / `label_so`.

## Result

- Adding/removing a region in **Site Settings → Locations** is the single source of truth for the Region dropdowns on the Users page.
- Stale or one-off region strings stored on individual polling stations no longer leak into the dropdown.
- No DB changes, no new files.
