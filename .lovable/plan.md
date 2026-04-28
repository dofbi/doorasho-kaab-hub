## Plan: Conditional Stats Cards on Polling Station Finder

### Goal
Show the Registered / Voted / Turnout stats cards **only when a filter is active** (Federal State, Region, City, search text, or GPS location). Hide the stats entirely when no filter is selected.

### Current Behavior
Stats cards always render — when no filter is active they display totals for **all** polling stations.

### Desired Behavior
- No filter selected → stats cards are hidden.
- Any filter active → stats cards show totals for the filtered subset.

### Technical Change
**File:** `src/components/sections/PollingStationFinderSection.tsx`

Update the IIFE that renders the stats cards (lines ~193–228). Change the scope logic:

- If `locationFilter || searchLocation || userLocation` is truthy → compute stats from `filteredStations`.
- Otherwise → return `null` so the cards do not render.

Remove the existing fallback that computed stats over `pollingStations` when no filter was active.

### No DB / API changes required.