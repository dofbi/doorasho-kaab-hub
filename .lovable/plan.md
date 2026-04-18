
Reference shows a floating pill navbar (bottom variant): white rounded container with shadow, active item ("Home") has a soft gray-tinted rounded-square background with primary-colored icon + bold label, inactive items show outline icon + muted label.

### Changes to `src/components/layout/BottomNav.tsx`

Restructure to floating pill:
- Outer `<nav>`: `fixed bottom-0 left-0 right-0 z-50 lg:hidden px-4 pb-4 safe-area-pb pointer-events-none`
- Inner container: `pointer-events-auto mx-auto max-w-md bg-card rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-border/40 px-2 py-2 flex items-center justify-around gap-1`
- Each `<Link>`: `flex flex-col items-center justify-center flex-1 rounded-2xl px-2 py-2 transition-all active:scale-95`
  - Active: `bg-secondary text-primary` (soft tinted square-rounded pill, primary icon + label)
  - Inactive: `text-muted-foreground`
- Icon: `h-5 w-5 mb-1`, stroke-width 2 (default outline style matches reference)
- Label: `text-[10px] font-semibold` when active, `font-medium` when inactive

`Layout.tsx` already has `pb-20` — sufficient. No change.

### File to change
- `src/components/layout/BottomNav.tsx`
