## Goal

When the user picks a value in the **City** filter dropdown in the Polling Station Finder, reveal an additional **"Polling Station"** dropdown listing only the stations within that selected city. Selecting a station focuses it (selects + opens its popup on the map / scrolls in the list). This second dropdown is only shown when the active filter is City — never for Federal State or Region.

## Behavior

- Default: only the existing 3 dropdowns (Federal State / Region / City) are visible.
- User picks a city (e.g. "Mogadishu") from the **City** dropdown:
  - A 4th dropdown appears inline next to the City dropdown: **"Polling Station in {City}"**.
  - Options are all active polling stations whose `city` matches (case-insensitive), sorted alphabetically.
  - Includes a "All stations in {city}" clear option at the top.
- User selects a station from this new dropdown:
  - Sets `selectedStation` so the map flies to it & opens its popup (existing logic), and the list view highlights/scrolls to it.
- The dropdown disappears if:
  - User clears the City filter, OR
  - User selects a Federal State or Region filter instead, OR
  - User types into the search box (which already clears `locationFilter`).

## Technical Changes

**File:** `src/components/sections/PollingStationFinderSection.tsx`

1. Inside the filter row (around line 290, after the City `<Select>`), conditionally render a new `<Select>` when `locationFilter?.type === "city"`:
   - Compute `stationsInCity = pollingStations.filter(s => s.city?.toLowerCase() === locationFilter.value.toLowerCase())`.
   - Render only if `stationsInCity.length > 0`.
   - Trigger label uses `t("voterGuide.finder.pollingStation") || "Polling Station"`.
   - On select: `setSelectedStation(station)` and `setShowResults(true)`. On `__clear__`: `setSelectedStation(null)`.
   - Use `selectedStation?.id` as the controlled `value` so it stays in sync.
2. No other state, props, or DB changes needed — reuses existing `selectedStation` state already wired to the map and list.

## Out of Scope

- Federal State and Region filters keep their current behavior (no station sub-filter).
- No admin editor changes; this is automatic when the City filter is enabled.
- No translation file edits required (uses fallback strings).
