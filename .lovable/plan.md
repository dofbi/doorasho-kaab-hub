
Goal: ensure the polling-station search suggestions/dropdowns on `/voter-guide` always render above the map and remain readable/clickable on all screen sizes.

1. Raise the search suggestions above the map stacking context
- Update `src/pages/VoterGuide.tsx` so the search input wrapper creates its own higher stacking context.
- Increase the suggestions panel z-index beyond the map overlays and make the wrapper `relative` with an explicit higher layer.
- Keep the current width, positioning, keyboard navigation, and click behavior unchanged.

2. Prevent the map container from visually overtaking nearby UI
- Adjust the map wrapper in `src/pages/VoterGuide.tsx` so it sits on a lower stacking layer than the search/filter controls.
- If needed, add a local class or utility to ensure the map section does not compete with the search panel’s stacking order.
- Preserve the existing map size, rounded corners, border, and lazy-loading behavior.

3. Normalize dropdown layering for the quick-filter selects
- Review the Federal State/Region, Region, and City `SelectContent` usage in `src/pages/VoterGuide.tsx`.
- Align their z-index/portal behavior with the search suggestions so all three quick-filter menus also appear above the map.
- Keep the current compact filter styling and responsive wrap layout intact.

4. Check the reusable polling-station finder section for the same issue
- Apply the same stacking-context fix in `src/components/sections/PollingStationFinderSection.tsx`, since it uses the same search suggestions pattern and can regress in page-builder usage.
- Keep its existing props-driven behavior unchanged.

5. Fix the current preview runtime breakage affecting `/voter-guide`
- Resolve the `useLanguage must be used within a LanguageProvider` runtime issue at the app/provider level so the page renders reliably in preview.
- Verify the fix preserves the existing i18n setup and does not change translation behavior elsewhere.

6. Validation after implementation
- Verify on `/voter-guide` that:
  - typing in the search box shows suggestions fully above the map
  - quick-filter dropdowns open above the map
  - suggestion items remain clickable
  - both list and map modes still work
  - mobile/tablet wrapping still looks correct
- Confirm the same behavior in the reusable finder section if it is used on other pages.

Files likely involved
- `src/pages/VoterGuide.tsx`
- `src/components/sections/PollingStationFinderSection.tsx`
- app/provider wiring file(s) causing the `LanguageProvider` runtime issue, likely `src/App.tsx` and/or `src/main.tsx`

Expected result
- The search suggestion dropdown and quick-filter dropdowns will appear in front of the map instead of behind it.
- Users will be able to read and select suggestions/options normally on desktop and smaller devices.
- `/voter-guide` will render without the current LanguageProvider runtime crash.
