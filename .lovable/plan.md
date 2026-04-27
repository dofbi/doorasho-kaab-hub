## Goal

Make the three location filters (Federal State, Region, City) in the Polling Station Finder cascade, so:

- Selecting a **Federal State** narrows the **Region** dropdown to regions inside that federal state, and narrows **Cities** to cities inside that federal state.
- Additionally selecting a **Region** narrows the **Cities** dropdown to cities inside that region (still inside the active federal state).
- Clearing a higher-level filter (e.g. clearing the federal state) also clears the dependent filters (region, city) so the user never ends up with a stale combination that returns zero stations.

The result list / map already uses `searchLocation` to filter, so the visible stations will continue to update correctly — this change is about which **options** appear in each dropdown.

## File to change

- `src/components/sections/PollingStationFinderSection.tsx`

## Behavior details

1. Track the active federal state and active region in addition to the existing single `locationFilter`. The simplest path: keep `locationFilter` (used for the "Polling station in {city}" sub-filter and search text), but add two new pieces of derived state:
   - `activeFederalState: string | null`
   - `activeRegion: string | null`
2. When the user picks a value in a dropdown:
   - **Federal State** → set `activeFederalState`, clear `activeRegion`, clear city selection in `searchLocation` if it no longer matches, update `locationFilter` to `{ type: "federal_state", value }`.
   - **Region** → set `activeRegion` (only allowed within current `activeFederalState` if one is set), update `locationFilter` to `{ type: "region", value }`.
   - **City** → keep current behavior, update `locationFilter` to `{ type: "city", value }` (which already enables the per-station sub-dropdown).
   - Selecting `__clear__` on any level clears that level **and** all dependent levels below it.
3. Recompute the dropdown option lists from a **scoped** subset of `pollingStations`:
   - `federalStateScope = pollingStations` (always full list).
   - `regionScope = activeFederalState ? pollingStations.filter(s => s.federal_state === activeFederalState) : pollingStations`.
   - `cityScope = regionScope.filter(s => activeRegion ? s.region === activeRegion : true)`.
   - Then run the existing `countBy` logic against the scoped list to produce `topFederalStates`, `topRegions`, `topCities`.
4. Keep the existing `maxTopItems` cap, sort-by-count, and the "All …" clear option in each dropdown.
5. Preserve the existing "Polling station in {city}" sub-dropdown and "Clear selection" button behavior.

## Edge cases

- If a previously selected region or city is no longer valid after a higher-level change (e.g. user switches federal state), reset `searchLocation`, `locationFilter`, and the per-station `selectedStation` so stale state doesn't linger.
- If the scoped list yields zero regions or zero cities, hide that dropdown (existing `topX.length > 0` guards already handle this once the lists are scoped).
- Case-insensitive matching for `federal_state` / `region` comparisons, consistent with existing filter logic.

## Out of scope

- No changes to the map component, search input, GPS button, or translations.
- No schema changes; we rely on the existing `federal_state`, `region`, `city` columns on `polling_stations`.
