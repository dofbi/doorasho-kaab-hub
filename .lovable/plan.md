## Goal

Make "Low" capacity polling station markers display in blue (instead of green) on the map, and update the legend swatch and popup text color to match.

## Changes

**File: `src/components/voter-guide/PollingStationMap.tsx`**

1. **Marker color** (line 46, in `getMarkerColor`): change the `"Low"` capacity branch from `#22c55e` (green) to `#3b82f6` (blue, matches Tailwind `bg-blue-500` already used for the user-location dot).

2. **Capacity legend swatch** (line 593): the "Low" capacity legend dot is already `bg-blue-500` from the previous edit — no change needed.

3. **Popup capacity text color** (lines 295–301 and 481–487): currently `text-green-600` when capacity is `"Low"`. Update to `text-blue-600` so the popup text matches the new marker color.

## Out of scope

- Turnout color mode (lines 37–45) is unchanged — high turnout stays green.
- Turnout legend (line 574) stays green for "High (>70%)".
