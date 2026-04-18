
User wants: when a region or city is selected from the dropdown, the map should visually focus on that area (zoom/pan to show those stations).

### Current state
- `VoterGuide.tsx` has Region/City `Select` dropdowns that set `searchLocation` and filter the list.
- `PollingStationMap` accepts `stations`, `selectedStation`, `userLocation`. It auto-centers on the average of `mappableStations` on initial render only.
- Selecting a region/city currently filters the list below but does NOT re-center the map.

### Plan

**1. `src/pages/VoterGuide.tsx`**
- Track selected region/city explicitly (or derive from `searchLocation` + which dropdown set it). Simplest: add `filterType: "region" | "city" | null` and `filterValue: string` state, set together with `searchLocation` in `handleSelect`.
- Compute `filteredMapStations`: when a region/city filter is active, pass only stations matching that region/city to `<PollingStationMap stations={...} />`. Otherwise pass all stations.
- This naturally causes the map to recompute its center over just the filtered stations.

**2. `src/components/voter-guide/PollingStationMap.tsx`**
- Add a `focusKey` (or `focusBounds`) prop derived from the active filter, e.g. the filter value string.
- In `MapController`, add an effect: when `stations` list changes due to filter (detected via `focusKey` change), call `map.fitBounds(...)` of the filtered stations' coordinates with padding, OR `flyTo` the centroid with zoom 12. Use `fitBounds` for best fit; fall back to `flyTo` centroid + zoom 13 if only 1 station.
- Skip the fit when `focusKey` is empty/null (no filter active) so initial behavior is unchanged.
- Guard so user-location flyTo still wins on first load only (already guarded by `hasFlownToUser` ref).

**3. UX details**
- Use `padding: [40, 40]` on `fitBounds` so markers aren't on the edge.
- Animate via `{ duration: 0.7 }` for smooth pan/zoom.
- If a filter yields 0 mappable stations, do nothing (map stays put; existing empty state in list handles messaging).

### Files to change
- `src/pages/VoterGuide.tsx` — track filter, pass filtered stations + focusKey to map
- `src/components/voter-guide/PollingStationMap.tsx` — add focus-on-filter effect using `fitBounds`
