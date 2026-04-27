Plan to make the polling-station popup appear in a fixed, screenshot-matching position on mobile:

1. Replace the mobile Leaflet popup behavior with a fixed overlay
   - Keep normal Leaflet marker clicks.
   - On mobile only, hide/avoid the default Leaflet station popup and render a custom card overlay inside the map container.
   - Position the card at the same visual spot as the screenshot: centered horizontally, around the upper-middle of the map, above the selected marker area.

2. Match the screenshot styling
   - White rounded card with shadow.
   - Close button at top-right.
   - Station title, address, region, hours, capacity, and “Get Directions” button.
   - Responsive width like `calc(100% - 96px)` with a safe max width so it fits 390px mobile screens.

3. Keep desktop behavior unchanged
   - Desktop/tablet can continue using the Leaflet popup anchored to the marker.
   - Mobile will use the fixed overlay so it no longer jumps, clips, or appears too high.

4. Adjust marker recentering for mobile
   - When a station is selected on mobile, center or slightly lower the marker beneath the fixed overlay so the popup/card and selected pin look like the provided screenshot.
   - Avoid Leaflet auto-pan fighting the fixed overlay.

Technical details:
- Update `src/components/voter-guide/PollingStationMap.tsx`.
- Add a small mobile detection state using `window.matchMedia("(max-width: 640px)")`.
- Render `<Popup>` only for non-mobile station markers, and render a custom absolutely positioned mobile overlay when `selectedStation` exists.
- Ensure `onStationDeselect` closes the fixed overlay from the close button.
- Preserve the existing station count badge and legend.