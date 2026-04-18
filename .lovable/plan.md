
Currently the map only auto-fits/zooms when a `focusKey` (region/city filter) is set. When no filter is active, the map uses initial center/zoom but doesn't fit to all stations — so users see a partial view.

### Fix
In `src/components/voter-guide/PollingStationMap.tsx`, update `MapController` so when `focusKey` is empty/null, it fits the map bounds to **all** mappable stations. When a filter is applied, keep current behavior (fit to filtered set).

Logic in the focus effect:
- If `focusKey` is set → fit to filtered stations (current behavior).
- If no `focusKey` → fit bounds to all stations passed in (which will be the full list per VoterGuide's existing logic).

Also pass a stable key from `VoterGuide.tsx` so the effect re-runs when filter is cleared (e.g. `focusKey={locationFilter || "all"}`).

### Files to change
- `src/components/voter-guide/PollingStationMap.tsx` — adjust `MapController` to always fit bounds (filtered or full)
- `src/pages/VoterGuide.tsx` — ensure `focusKey` changes when filter clears (pass `locationFilter || "all"`)
