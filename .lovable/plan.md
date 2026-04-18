
Add native-style pull-to-refresh on mobile public pages.

### Approach
Create a `PullToRefresh` wrapper component using touch events (touchstart/touchmove/touchend). When user is at `scrollY === 0` and pulls down past a threshold (~70px), show a spinner indicator that follows the finger with rubber-band resistance. On release past threshold, trigger refresh (re-fetch current route data) and animate back.

Refresh action: simplest reliable approach is `window.location.reload()` since the app uses many React Query hooks per page and a global queryClient invalidation would require plumbing. Reload matches native pull-to-refresh UX and guarantees fresh data everywhere.

Mobile-only (`lg:hidden` / detect via `useIsMobile`) — desktop browsers already have their own refresh.

### Files

**1. New: `src/components/layout/PullToRefresh.tsx`**
- Wraps children, listens for touch events on window
- State: `pullDistance`, `refreshing`
- Only activates when `window.scrollY === 0` and touch starts
- Apply rubber-band: `distance = Math.min(pull * 0.5, 120)`
- Indicator: fixed top, centered, shows `Loader2` icon (rotates while refreshing, scales/rotates by pull progress otherwise), background pill with shadow
- On release ≥ threshold (70px): set refreshing, brief delay (~600ms), call `window.location.reload()`
- Use `useIsMobile` hook to no-op on desktop

**2. `src/components/layout/Layout.tsx`**
- Wrap `<main>` content with `<PullToRefresh>`

### Key behavior
- Indicator appears below the (auto-hiding) header at `top-20`
- Disabled when not at scroll top (prevents accidental triggers mid-page)
- Uses existing `Loader2` from lucide-react and project tokens (`bg-background`, `border-border`, `text-primary`)
