
The selected input is on `/voter-guide`. Looking at the page, this is likely the polling station search input. Let me confirm by checking the file.

Plan: Add live autocomplete suggestions dropdown to the polling station search input on the Voter Guide page. As the user types, show a dropdown listing matching stations (by name/region/district). Clicking a suggestion centers the map on that station and/or filters the list.

### Changes
**`src/pages/VoterGuide.tsx`** (the page hosting the search input)
- Wrap the search `<Input>` in a relative container
- Below input, render an absolutely-positioned dropdown card (`bg-popover`, `border`, `rounded-md`, `shadow-lg`, `z-50`, `max-h-72 overflow-auto`) when:
  - input is focused, AND
  - query length ≥ 1, AND
  - matching stations exist
- Show top 8 matches with station name (bold) + region/district (muted text) + MapPin icon
- On click: set the search to that station's name, select/highlight it on the map (pan/zoom via `PollingStationMap`), close dropdown
- Highlight the matched substring in suggestion text
- Close on: blur (with slight delay so click registers), Escape key, selection
- Keyboard nav: ArrowUp/Down to move highlighted item, Enter to select

**`src/components/voter-guide/PollingStationMap.tsx`** (if needed)
- Accept optional `focusedStationId` prop; when it changes, pan map to that station's coords and open its popup

### Notes
- Empty state: if query has no matches, show a single muted "No stations found" row inside the dropdown
- Mobile: dropdown spans full width of input, scrollable
- Uses existing design tokens only — no new colors

### Files to change
- `src/pages/VoterGuide.tsx`
- `src/components/voter-guide/PollingStationMap.tsx` (only if focus-on-select is wanted)
