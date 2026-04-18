
Add native-style pull-to-refresh on mobile that reloads page data when user pulls down from the top.

### Behavior
- Mobile only (hidden on `lg+`)
- Activates only when scrollY === 0 and user pulls down with touch
- Shows a circular spinner indicator that grows/rotates as user pulls
- Threshold: 70px pull → triggers refresh
- On release past threshold: spin loader, then `window.location.reload()`
- Haptic feedback on trigger (uses existing `useHaptic` hook)

### Implementation
**New file:** `src/components/layout/PullToRefresh.tsx`
- Wraps children, attaches `touchstart`/`touchmove`/`touchend` listeners to window
- Tracks `pullDistance` state with rubber-band easing (`distance * 0.5`)
- Renders fixed indicator at top: `<div>` with `RefreshCw` icon from lucide-react, rotating based on pull progress, opacity scaling 0→1
- Indicator transforms: `translateY(${Math.min(pullDistance, 80)}px)` and `rotate(${pullDistance * 4}deg)`
- On release ≥70px: set `refreshing=true`, trigger haptic, call `window.location.reload()` (or accept optional `onRefresh` prop)
- Ignores pulls when scrollY > 0 or any scrollable parent is scrolled

### Integration
**Edit:** `src/components/layout/Layout.tsx`
- Wrap main content with `<PullToRefresh>` so it works on every public page

### Files
- Create: `src/components/layout/PullToRefresh.tsx`
- Edit: `src/components/layout/Layout.tsx`
