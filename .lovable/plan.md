
Add resource counts to the Resources page in three places: a summary count above the grid, counts on each category pill, and counts inside the Source filter dropdown.

## Change to `src/pages/Resources.tsx`

1. **Compute counts** (after `resources` is loaded, before render):
   - `categoryCounts`: for each category in `categories`, count items in `resources` matching that category. The "All" pill shows `resources.length`.
   - `sourceCounts`: map of `source name → count` from `resources`. "All Sources" shows `resources.length`.
   - `filteredResources.length` is reused for the result summary.

2. **Result count above grid** (inside the Resources Grid `<section>`, before the loading/empty/grid branches):
   - Render a small line: `Showing {filteredResources.length} of {resources?.length ?? 0} resources` (Somali: `Soo bandhig {n} ka mid ah {total} agab`).
   - Hide while `isLoading`.

3. **Counts on category pills** (lines ~160–173):
   - Append ` (count)` after the localized label inside each `<button>`, using a muted span: `<span className="ml-1 opacity-70">({categoryCounts[category.key] ?? 0})</span>`.

4. **Counts in Source dropdown** (lines ~183–188):
   - "All Sources" item: append `({resources?.length ?? 0})` in a muted span.
   - Each source item: append `({sourceCounts[source] ?? 0})` in a muted span, matching the styling used in the polling station finder (muted `text-muted-foreground`).

5. **Bold-selected highlight (consistency with polling station dropdowns)**:
   - In the Source dropdown, mark the currently selected `SelectItem` with `font-extrabold` and a more muted count (`text-muted-foreground/60`); non-selected items keep `font-medium` with `text-muted-foreground`. This matches the recently-approved highlight pattern.

No data fetching, filtering, or layout changes beyond the small count text additions.

## Validation

- On `/resources`, the grid section shows "Showing X of Y resources" that updates as you type in search or change filters.
- Each category pill shows its count (e.g. "Laws (12)"); "All" shows the total.
- Opening the Source dropdown shows each source with its `(count)`; the active source is visibly heavier and its count more muted.

## Files involved

- `src/pages/Resources.tsx`
