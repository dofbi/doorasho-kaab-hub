# Per-scope turnout breakdown chart

Restructure the Turnout breakdown chart in `src/components/sections/PollingStationFinderSection.tsx` so its rows depend on whether a station is selected.

## Behavior

**When a station is selected**, show three stacked bars representing the totals of the administrative scopes the station belongs to:

1. **Federal State** total — all stations whose `federal_state` matches the selected station's
2. **Region** total — all stations matching the selected station's `federal_state` + `region`
3. **City** total — all stations matching `federal_state` + `region` + `city`

Each bar shows Voted vs Remaining (registered − voted), aggregated across that scope. Each row labeled with the scope tier ("Federal State", "Region", "City") and a sub-label with the actual name (e.g. "Banadir"). A turnout % is shown to the right of each bar.

Bars share a common X-axis domain (`max registered` across the three rows) so widths are visually comparable — the City bar is naturally shortest, Federal State longest.

**When no station is selected**, keep the current single aggregated bar reflecting `filteredStations` (the active filter scope or "All stations").

## Layout

Each row: `[scope label / sub-label] [bar] [turnout %]` in a 3-column grid. Compact (~28px per bar, total ~140px when 3 rows visible).

## Edge cases

- Skip any scope row whose aggregate has zero registered AND zero voted.
- If the selected station has missing `region` or `city`, gracefully omit that row.
- Title remains "Turnout breakdown — {station name | filter value | All stations}".
- Footer station-count line only renders in non-selected mode (it isn't meaningful per scope row).

## Files

- `src/components/sections/PollingStationFinderSection.tsx` — replace the existing chart IIFE block (lines 253–334).

No new dependencies, no other files touched.
