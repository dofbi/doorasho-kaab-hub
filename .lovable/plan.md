
Redesign the mobile bottom navigation to match the reference: a floating, pill-shaped white "island" that hovers above the screen edge, with the active item highlighted as a soft-tinted rounded pill behind the icon + label.

### Visual target (from reference)
- Floating pill bar, not edge-to-edge
- White (card) background, large border-radius (fully rounded), soft drop shadow
- Margin from screen edges (left, right, bottom)
- Active item: soft primary-tinted rounded pill background, primary-colored icon + label
- Inactive items: muted icon + label, no background
- Icon + label stacked, centered

### Changes

**1. `src/components/layout/BottomNav.tsx`** — restructure the nav:
- Outer `<nav>`: remove top border + full-width background. Make it a floating container: `fixed bottom-0 left-0 right-0 z-50 lg:hidden px-3 pb-3 safe-area-pb pointer-events-none`
- Inner wrapper (new): `pointer-events-auto mx-auto max-w-md bg-card rounded-full shadow-lg border border-border/50 px-2 py-2 flex items-center justify-around`
- Each `<Link>`: change to a pill button — `flex flex-col items-center justify-center flex-1 rounded-full px-2 py-2 transition-all`
  - Active: `bg-primary/10 text-primary` (soft tinted pill behind icon/label, matching reference's tinted active state)
  - Inactive: `text-muted-foreground`
- Keep icon `h-5 w-5 mb-0.5` and label `text-[10px] font-medium`
- Keep haptic + active-scale

**2. `src/components/layout/Layout.tsx`** — keep `pb-20 lg:pb-0` (already accounts for floating nav height + bottom margin); no change needed unless content clipping appears.

### Files to change
- `src/components/layout/BottomNav.tsx` — restructure to floating pill design with tinted active pill

Desktop unchanged (`lg:hidden`).
