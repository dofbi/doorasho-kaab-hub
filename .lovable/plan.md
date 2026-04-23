

## Add filters to Polling Stations admin

Add quick-filter dropdowns next to the search input on `/admin/polling-stations` so admins can narrow the list by **Federal State**, **Region**, **City**, and **Status**, in addition to the existing text search.

### Changes to `src/pages/admin/PollingStations.tsx`

1. **New filter state** (alongside `searchQuery`)
   - `federalStateFilter: string` (default `"all"`)
   - `regionFilter: string` (default `"all"`)
   - `cityFilter: string` (default `"all"`)
   - `statusFilter: "all" | "active" | "inactive"` (default `"all"`)

2. **Derive option lists from the loaded `stations`**
   - `federalStateOptions`: unique non-null `station.federal_state` values, labelled via `SOMALI_REGION_CONFIG[key]?.label ?? key`.
   - `regionOptions`: unique non-null `station.region` values, alphabetically sorted.
   - `cityOptions`: unique non-null `station.city` values, alphabetically sorted, filtered to the selected region when one is active (so the City list stays relevant).

3. **Extend `filteredStations`**
   - Keep the current search check, then `&&` additional checks:
     - `federalStateFilter === "all" || station.federal_state === federalStateFilter`
     - `regionFilter === "all" || station.region === regionFilter`
     - `cityFilter === "all" || station.city === cityFilter`
     - `statusFilter === "all" || (statusFilter === "active" ? station.is_active : !station.is_active)`

4. **UI in the search row (line ~393–404)**
   - Convert the single search wrapper into a `flex flex-wrap items-center gap-2` row containing:
     - the existing search input (kept at `max-w-sm`)
     - four `Select` dropdowns (Federal State, Region, City, Status), each ~`w-[180px]`, with an "All …" first option
     - a small ghost "Clear" button that appears only when any filter or search is active and resets all four filters + search
   - When `regionFilter` changes, reset `cityFilter` to `"all"` to avoid stale city selections.

5. **Empty state copy (line ~415–418)**
   - Update the "No polling stations found" sub-message to reflect filters too: show "Try adjusting your search or filters" when any filter or search is active.

### Validation
- With no filters selected, the table shows all stations (unchanged behaviour).
- Selecting Federal State = Banadir narrows rows to Banadir stations; Region/City lists update accordingly.
- Selecting a Region restricts the City dropdown to cities in that region.
- Status = Inactive shows only stations with `is_active = false`.
- "Clear" resets all filters and the search box; the filter row wraps cleanly on smaller widths.

### Files involved
- `src/pages/admin/PollingStations.tsx`

