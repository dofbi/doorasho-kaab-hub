## Goal
Show the **Registered / Voted / Turnout** stat cards only when the user has selected a specific polling station (clicked one in the list or on the map). Hide them in all other cases (no selection, location dropdown filter only, GPS, search).

## Change
**File:** `src/components/sections/PollingStationFinderSection.tsx` (lines 193–253)

Update the stats block so it:
1. Returns `null` unless `selectedStation` is set.
2. Computes Registered / Voted / Turnout from that single `selectedStation` instead of the aggregate of `filteredStations`.
3. Updates tooltip text to reference the selected station's name (e.g. "Registered voters at {station name}.") instead of the location filter scope.

### Logic sketch
```ts
if (!selectedStation) return null;
const totalRegistered = selectedStation.registered ?? 0;
const totalVoted = selectedStation.voted ?? 0;
const turnout = totalRegistered > 0 ? Math.round((totalVoted / totalRegistered) * 100) : 0;
if (totalRegistered === 0 && totalVoted === 0) return null;
const scopeLabel = selectedStation.name;
// tooltips now say "...at {scopeLabel}."
```

### Behavior
- No station selected → cards hidden (even if a region/city filter is active).
- User clicks a station in list view or a marker on the map → `selectedStation` is set → cards appear with that station's numbers.
- Selecting a different station updates the numbers.
- The existing scroll-into-view effect for `selectedStation` is unaffected.

No other files are modified.