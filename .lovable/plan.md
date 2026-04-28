# Add breakdown chart under stats cards

Add a compact chart below the Registered / Votes / Turnout cards in the Polling Station Finder. The chart reflects the **current filtered results** (after applying location filter / search), not just the selected station — so it remains useful at every filter scope.

## Scope

File: `src/components/sections/PollingStationFinderSection.tsx`

Insert the chart **between the stats cards block (ends line 250)** and the **map color-by toggle (line 252)**. Visible whenever `filteredStations` has at least one station with reporting data (registered or voted > 0).

## Chart design

A single small **horizontal stacked bar chart** titled "Turnout breakdown — {scope label}" showing two series across the filtered set:

- **Voted** (filled in primary color)
- **Remaining registered** (registered − voted, muted color)

Plus a compact summary line under the bar:
`{totalVoted} voted · {remaining} remaining · {turnoutPct}% turnout · {stationCount} stations`

Why a stacked bar (not pie / multi-bar):
- Fits under three cards with minimal vertical space (~80px tall)
- Communicates turnout proportion at a glance for the filtered scope
- Works for both single-station selection and aggregate filter views

### Scope label logic

- If `selectedStation` → station name
- Else if `locationFilter` → `locationFilter.value`
- Else if `searchLocation` → search term
- Else → "All stations"

### Data source

Aggregate from `filteredStations`:
```ts
const agg = filteredStations.reduce(
  (a, s) => ({
    registered: a.registered + (s.registered ?? 0),
    voted: a.voted + (s.voted ?? 0),
  }),
  { registered: 0, voted: 0 }
);
const remaining = Math.max(agg.registered - agg.voted, 0);
const turnoutPct = agg.registered > 0 ? Math.round((agg.voted / agg.registered) * 100) : 0;
```

Render `null` if `agg.registered === 0 && agg.voted === 0`.

## Implementation

- Use `recharts` (already used elsewhere, e.g. `TrendChart.tsx`) with `BarChart` + `layout="vertical"` + two stacked `Bar` series, height ~70.
- Colors: `hsl(var(--primary))` for Voted, `hsl(var(--muted))` for Remaining.
- Wrap in a `Card`-style container matching the stats cards (border, rounded, padded), full width below the 3-card grid.
- Tooltip shows raw counts and percentages.
- No new dependencies.

## Out of scope

- No per-region or per-station drilldown (kept compact)
- No additional chart types (trend over time isn't available — no historical data on stations)
- No changes to the stats cards themselves (still selected-station only)
