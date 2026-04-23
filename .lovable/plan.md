
Add a third quick filter on the Voter Guide polling-station finder for Federal State/Region, matching the existing Region and City filter behavior.

1. Extend the polling-station data used by `/voter-guide`
- Update `src/pages/VoterGuide.tsx` so the local `PollingStation` type includes `federal_state`.
- Update the public polling-stations query to select `federal_state` from Supabase.
- Keep the existing public access pattern unchanged since `polling_stations` already allows public reads for active records.

2. Add a Federal State/Region quick-filter dropdown beside Region and City
- In the existing quick-filter block in `src/pages/VoterGuide.tsx`, compute top federal states the same way top regions and top cities are currently derived.
- Render a third `Select` with:
  - localized placeholder text
  - an “All federal states/regions” clear option
  - options showing the federal-state label plus station count
- Keep the current compact styling and responsive wrapping so all three filters work on smaller screens.

3. Reuse the existing filter state instead of introducing a separate system
- Expand `locationFilter` from `{ type: "region" | "city"; value: string }` to include `"federal_state"`.
- Reuse the existing `handleSelect` flow so choosing a federal state:
  - updates `searchLocation`
  - shows results
  - sets the active filter
  - clears suggestions
- Preserve the current clear/reset behavior used by Region and City.

4. Make filtering/search respect the new federal-state value
- Update the `filteredStations` matching logic so search text also matches `station.federal_state`.
- Update the live suggestion filtering to include `federal_state` in the searchable fields.
- Update the suggestion row secondary text so it can show federal state together with city/region when useful, without making the list visually noisy.

5. Keep map/list behavior aligned with the new filter
- Ensure the existing map handoff still works when `locationFilter.type === "federal_state"`.
- Keep the current map focus behavior, selected-station behavior, and list rendering intact.
- If needed, make the `focusKey` string generation generic so federal-state filtering triggers the same map refocus as region/city filters.

6. Add localization strings
- Update:
  - `src/i18n/translations/en.json`
  - `src/i18n/translations/so.json`
- Add keys for:
  - federal state/region dropdown label
  - “All federal states/regions”
- Keep wording consistent with the rest of the Voter Guide finder labels.

Technical details
- Primary file:
  - `src/pages/VoterGuide.tsx`
- Translation files:
  - `src/i18n/translations/en.json`
  - `src/i18n/translations/so.json`
- No database migration needed.
- No RLS changes needed.
- The feature should use the existing `polling_stations.federal_state` column and existing public read policy.

Expected result
- The Voter Guide finder will show three quick filters: Federal State/Region, Region, and City.
- Users will be able to narrow polling stations by federal state/region with the same UX pattern already used for Region and City.
- Search, suggestions, list results, and map results will all stay in sync with the new filter.
