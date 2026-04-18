
Extend the autocomplete/filtering on `/voter-guide` to also match by **region** and **city** (in addition to name and address which already work).

### Current state
In `src/pages/VoterGuide.tsx`, the search likely filters/suggests on `name` + `address` + `region`. Need to confirm and add `city` (which exists on `polling_stations` table).

### Changes — `src/pages/VoterGuide.tsx`

**1. Suggestion filter logic**
- Update the match predicate to include `city`:
  ```
  station.name?.toLowerCase().includes(q) ||
  station.address?.toLowerCase().includes(q) ||
  station.region?.toLowerCase().includes(q) ||
  station.city?.toLowerCase().includes(q)
  ```

**2. Suggestion item display**
- Show region + city together as the muted secondary line, e.g. `"{city} • {region}"` (skip empty parts gracefully).
- Apply the existing `highlight()` helper to name, address, region, and city so the matched substring is marked wherever it appears.

**3. Main results list filter**
- Apply the same expanded predicate to the filtered station list rendered below the map, so typing "Mogadishu" or "Banadir" surfaces all matching stations even without exact name match.

**4. Optional quick chips (nice-to-have)**
- Above suggestions or below the input, render small chip buttons for the top 3–5 distinct regions present in the data. Clicking a chip sets the search to that region name. Skip if it clutters the UI — defer unless requested.

### Notes
- No DB changes needed — `city` and `region` columns already exist on `polling_stations`.
- No changes to `PollingStationMap.tsx`.
- Empty/null safety: use optional chaining everywhere since `region`/`city` are nullable.

### Files to change
- `src/pages/VoterGuide.tsx`
