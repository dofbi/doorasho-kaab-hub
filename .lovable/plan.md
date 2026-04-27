# Fix Mobile Popup Position on Polling Station Map

## Problem
On mobile, when a station marker is tapped, Leaflet opens the popup above the marker. Because the popup is tall (~300–350px) and the marker often sits near the top of the visible map area, the popup is clipped or pushed above the viewport. Additionally, the map flyTo zooms to the marker location, leaving little room above it for the popup.

## Solution
Two coordinated changes inside `src/components/voter-guide/PollingStationMap.tsx`:

### 1. Configure Popup auto-pan with generous padding
Pass options to each `<Popup>` so Leaflet always pans the map to keep the popup fully visible:
- `autoPan={true}`
- `autoPanPadding={[20, 20]}`
- `keepInView={true}`
- `maxWidth={280}` (slightly tighter on mobile to avoid horizontal clipping)

### 2. Offset the flyTo target on mobile so the marker sits in the lower half
In `MapController`, when a `selectedStation` becomes active, instead of `map.flyTo([lat, lng], 15)`, project the latlng to a pixel point, shift it downward by ~120px (so the popup that opens above has room), then unproject and fly to that adjusted center. This is only applied on viewports below `sm` (≤640px) using `window.matchMedia("(max-width: 640px)")`.

```ts
const isMobile = window.matchMedia("(max-width: 640px)").matches;
const targetZoom = 15;
if (isMobile) {
  const point = map.project([lat, lng], targetZoom);
  const shifted = L.point(point.x, point.y + 140); // push marker down in view
  const newCenter = map.unproject(shifted, targetZoom);
  map.flyTo(newCenter, targetZoom, { duration: 0.5 });
} else {
  map.flyTo([lat, lng], targetZoom, { duration: 0.5 });
}
```

### 3. Slight popup style tweak
Add a small top offset via Popup `offset={[0, -28]}` so the popup tip sits just above the marker icon, plus rely on `autoPan` to handle the rest.

## Files Changed
- `src/components/voter-guide/PollingStationMap.tsx` — popup props + mobile-aware flyTo offset

## Result
Tapping any marker on mobile pans the map so the marker drops into the lower portion of the map, and the popup opens fully visible above it without clipping at the top edge.