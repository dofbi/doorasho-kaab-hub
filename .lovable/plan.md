
Highlight the currently selected option in the polling station finder dropdowns by giving it a stronger font weight (`font-extrabold`) and a more muted count, so users can quickly see which value is active.

## Change to `src/components/sections/PollingStationFinderSection.tsx`

In the Regions and Cities `Select` dropdowns (lines ~209–238):

- Compute `currentValue = matchValue(topRegions)` / `matchValue(topCities)` once per dropdown.
- For each `SelectItem`, compare its value to `currentValue`:
  - Selected item: `font-extrabold` on the row, count span uses `text-muted-foreground/60 font-semibold`.
  - Non-selected items: keep current `font-bold` + `text-muted-foreground font-bold` count.
- Apply the same treatment to the `__clear__` item ("All regions" / "All cities") so it appears highlighted when no region/city filter is active.

No other behavior, layout, or business logic changes.

## Validation

- On `/voter-guide`, open the Regions dropdown: the active region row is visibly heavier than the others, and its `(count)` is more muted.
- Switching the active filter updates which row is highlighted.
- With no region/city selected, the "All regions" / "All cities" row is the highlighted one.

## Files involved

- `src/components/sections/PollingStationFinderSection.tsx`
