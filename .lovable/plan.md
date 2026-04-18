
The user is on mobile (390px viewport) and selected the Home item in the `BottomNav`. They want more bottom padding so the nav sits higher / has breathing room from the bottom edge of the screen (likely to clear the iOS home indicator / browser bottom UI).

Looking at `src/components/layout/BottomNav.tsx`, the `<nav>` already has `safe-area-pb` (custom class for iOS safe-area inset) and the inner row is `h-16 px-2`. On many Android Chrome / mobile browsers there's no safe-area inset, so the nav sits flush to the bottom edge.

### Plan: add bottom padding to the BottomNav

In `src/components/layout/BottomNav.tsx` (the `<nav>` element, ~line 47):
- Add `pb-2` so there is always a small gap from the bottom edge.
- Keep the existing `safe-area-pb` so iOS devices with a home indicator still get the larger inset (safe-area inset adds on top of `pb-2`).

Also bump the `main` bottom spacing in `src/components/layout/Layout.tsx` from `pb-16` to `pb-20` so page content isn't hidden behind the now slightly taller nav.

### Files to change
- `src/components/layout/BottomNav.tsx` — add `pb-2` to the `<nav>` className
- `src/components/layout/Layout.tsx` — change `pb-16` to `pb-20` on the `<main>` (mobile only; `lg:pb-0` stays)

Desktop (`lg:` and up) is unaffected since BottomNav is hidden via `lg:hidden`.
