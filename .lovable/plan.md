# Plan: Single-layer Turnout breakdown chart

## Goal
The "Turnout breakdown" chart currently shows up to 3 stacked rows (Federal State, Region, City) when a polling station is selected. Per the screenshot, it should always render as **a single row** matching the most specific available scope.

## Change

**File:** `src/components/sections/PollingStationFinderSection.tsx` (lines ~253–337, inside the chart-building IIFE)

Replace the multi-row logic with single-row logic:

- **When a station is selected**: pick the most specific scope available — `city` if present, else `region`, else `federal_state` — and build **one** row aggregating all stations matching that scope. The row's `tier` label becomes the scope value (e.g. "puntland"), shown in the same place as before. Also keep the parent header text `Turnout breakdown — <scope>`.
- **When no station is selected**: keep current behavior (single row from filtered stations, only shown if a filter/search is active). No change needed.
- Remove the `fsRow` / `rgRow` / `ctRow` array assembly; produce exactly one `Row` or return `null`.
- Optionally simplify the row layout: since there's only ever one row now, the `tier`/`sublabel` left column can just show the scope name (no need for both "Federal State" tier label + sublabel). Show just the scope value bold (matches screenshot's "puntland" left label).

Everything else (legend, percentages, Registered text, tooltip, station-count footer) stays as-is.

## Result
The chart always displays exactly one horizontal bar with Voted / Remaining segments and the right-side stats — matching the screenshot.
