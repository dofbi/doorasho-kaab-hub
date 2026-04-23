
Make the dropdown trigger text bold across the polling station finder on the Voter Guide page.

## Context

The user is on `/voter-guide`. The visible dropdowns there are the polling station finder filters (Federal State, Region, District) rendered by `src/components/sections/PollingStationFinderSection.tsx`. The selected text shown inside each `SelectTrigger` should appear in bold.

## Change

**`src/components/sections/PollingStationFinderSection.tsx`**

- Add `font-bold` (or `font-semibold` if `bold` looks too heavy) to each `SelectTrigger` used for the Federal State, Region, and District filters so the chosen value displays in bold.
- Apply the same class to the placeholder/value text so both the empty and selected states appear bold consistently.
- Leave the dropdown menu items (`SelectItem`) at their default weight unless you also want those bold — confirm below.

## Validation

- Visit `/voter-guide`, scroll to "Find Your Polling Station".
- Each filter dropdown's trigger label (placeholder and selected value) renders in bold.
- Layout, height, and spacing of the dropdowns are unchanged.

## Files involved

- `src/components/sections/PollingStationFinderSection.tsx`
