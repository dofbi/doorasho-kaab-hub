## Goal
When the user hovers a polling station marker on the map, display the station's name as a small tooltip above the marker. Click behavior (opening the full popup) stays unchanged.

## Changes
File: `src/components/voter-guide/PollingStationMap.tsx`

1. Add `Tooltip` to the `react-leaflet` import (alongside `Marker`, `Popup`, etc.).
2. Inside each `<Marker>` (both the user-location marker around line 419 and the station marker around line 432), add a `<Tooltip>` child:
   - For station markers: render `{station.name}` (capitalized via existing `capitalizeFirst` helper if present in the file; otherwise inline `name.charAt(0).toUpperCase() + name.slice(1)`).
   - Props: `direction="top"`, `offset={[0, -28]}`, `opacity={1}`, `className="ps-marker-tooltip"`.
   - Skip the user-location marker (no name to show) — only add for polling stations.
3. Add a tiny style block (or extend existing one) so the tooltip matches the app theme: white background, subtle shadow, small rounded corners, `text-xs font-medium`. Can be done with a `className` mapped in `src/index.css` or inline via a `<style>` tag already used in the file.

## Notes
- Leaflet `Tooltip` shows on mouseover by default on desktop and is harmless on touch (mobile users tap to open the popup as today).
- No data, routing, or RBAC changes.
