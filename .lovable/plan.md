## Goal

Make the polling station markers and their hover tooltips accessible via screen readers and keyboard, on the map in `src/components/voter-guide/PollingStationMap.tsx`.

Leaflet `divIcon` markers render as `<div>` elements that aren't focusable or labeled by default, and Leaflet `Tooltip` is a visual-only element with no ARIA role. We'll fix both.

## Changes (single file: `src/components/voter-guide/PollingStationMap.tsx`)

### 1. Make marker icon HTML accessible

Update `createCustomIcon(color)` to accept an accessible label and turnout/capacity status, and inject ARIA + tabindex into the wrapping `<div>`:

- Add `role="button"`
- Add `tabindex="0"` so the marker is keyboard-focusable
- Add `aria-label` describing the station (e.g. "Polling station: {name}. Status: {Low/Medium/High capacity} or {turnout %}")
- Mark inner SVG `aria-hidden="true"` and `focusable="false"`
- Add a visible focus ring via CSS (outline) so keyboard users see focus

Signature becomes: `createCustomIcon(color: string, ariaLabel: string)`.

### 2. Pass label from the marker loop

In the `mappableStations.map(...)` block (around line 431):
- Compute `ariaLabel` per station using name + capacity (or turnout % when `colorBy === "turnout"` and registered/voted available).
- Pass to `createCustomIcon(getMarkerColor(...), ariaLabel)`.

### 3. Keyboard activation (Enter / Space opens popup)

Leaflet markers don't natively handle keys. Add an `add` event handler on the `<Marker>` to attach a `keydown` listener to the icon element:
- On `Enter` or `Space`: `e.preventDefault()` and call `onStationSelect?.(station)` (mirrors current click behavior, which also opens the popup).
- Clean up on `remove` event.

### 4. Tooltip accessibility

On the `<Tooltip>` `add` handler (already exists at line 446), additionally:
- Set `role="tooltip"` on the tooltip element.
- Generate a stable `id="ps-tooltip-{station.id}"`.
- On the marker icon element, set `aria-describedby` to that id while the tooltip is shown, and remove it on tooltip `remove`.

This wires hover/focus tooltip text to assistive tech.

### 5. Show tooltip on keyboard focus

Leaflet only opens tooltips on mouseover by default. In the marker's `add` handler:
- Add `focus` listener on the icon element → call `marker.openTooltip()`.
- Add `blur` listener → `marker.closeTooltip()`.

This gives keyboard users the same hover-tooltip experience.

### 6. CSS focus indicator (in same file's existing `<style>` injection if present, otherwise `src/index.css`)

Add:
```css
.custom-marker > div:focus-visible {
  outline: 3px solid hsl(var(--ring));
  outline-offset: 2px;
}
```

So focus is clearly visible against the map.

### 7. User location marker

Apply the same treatment lightly to the user-location marker icon: `role="img"`, `aria-label="Your current location"`, `aria-hidden` on decorative inner pulse divs. No keyboard handler needed (it isn't interactive).

## Out of scope

- Refactoring the popup contents (already has `aria-label` at line 260 and semantic headings).
- Restructuring marker icons to native `<button>` (would require leaving Leaflet's divIcon pattern).

## Verification after build

- Tab through the map: each station marker receives a visible focus ring.
- Screen reader announces "Polling station: {name}. {status}, button".
- Pressing Enter/Space on a focused marker opens its popup.
- Focusing a marker shows the colored tooltip; blurring hides it.
- Mouse hover behavior unchanged.
