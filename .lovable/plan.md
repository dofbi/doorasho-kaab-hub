Fix the resource fullscreen document preview so the X/Download toolbar is fully visible above the site header and notch areas.

## Changes to `src/pages/ResourceDetail.tsx`

1. Import `useEffect` alongside `useState` (line 1).
2. Lock body scroll while fullscreen is active — add a `useEffect` after the `copied` state that toggles `document.body.style.overflow = "hidden"` when `isFullscreen` is true and restores the previous value on cleanup.
3. Bump overlay z-index (line 303) from `z-[100]` → `z-[1100]` so it sits above the site header (`z-[1000]`).
4. Add safe-area insets to the overlay wrapper via inline style: `paddingTop: "env(safe-area-inset-top)"`, `paddingBottom: "env(safe-area-inset-bottom)"`. This keeps the toolbar (X / Download) clear of mobile notches and home indicators.

No other behavior changes; toolbar markup, iframe, and exit logic remain the same.

## Validation

- Desktop `/resources/<slug>`: clicking Full Screen covers the site header completely; X and Download are visible top-right.
- Mobile (notched devices): toolbar sits below the status bar/notch; iframe fills remaining space.
- Background page does not scroll while fullscreen is open; scroll is restored on close.