## Update "Clear Selection" Button to Reset All Filters

### Problem
The "Clear selection" button in the polling station finder only clears the selected station (`setSelectedStation(null)`), leaving the location filter, search text, and results visible.

### Change
Update the `onClick` handler of the "Clear selection" button (lines 633–645) to also reset:
- `searchLocation` → `""`
- `showResults` → `false`
- `locationFilter` → `null`
- `selectedStation` → `null`

### Technical Detail
File: `src/components/sections/PollingStationFinderSection.tsx`

```text
Current onClick:
  onClick={() => setSelectedStation(null)}

New onClick:
  onClick={() => {
    setSearchLocation("");
    setShowResults(false);
    setLocationFilter(null);
    setSelectedStation(null);
  }}
```

This is a single-button handler change with no UI layout or data-flow modifications.
