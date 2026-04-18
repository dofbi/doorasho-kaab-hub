
Modernize the mobile bottom nav into a clean, standard floating pill design.

### Design
- Floating white pill bar with soft shadow, margins from screen edges
- Active item: soft primary-tinted rounded pill behind icon + label, primary color
- Inactive: muted icon + label
- Smooth transitions, tap scale, larger touch targets (52px min)
- Backdrop blur for modern glass feel

### Changes to `src/components/layout/BottomNav.tsx`
- Outer `<nav>`: `fixed bottom-0 left-0 right-0 z-50 lg:hidden px-4 pb-3 safe-area-pb pointer-events-none` (remove top border + full bg)
- Inner container: `pointer-events-auto mx-auto max-w-md bg-card/95 backdrop-blur-lg rounded-full shadow-[0_4px_24px_rgba(0,0,0,0.12)] border border-border/40 px-2 py-1.5 flex items-center justify-around gap-1`
- Each `<Link>`: `flex flex-col items-center justify-center flex-1 min-h-[52px] rounded-full px-2 py-1.5 transition-all duration-200 active:scale-90`
  - Active: `bg-primary/10 text-primary`
  - Inactive: `text-muted-foreground hover:text-foreground`
- Icon: `h-5 w-5 mb-0.5`, label: `text-[10px] font-medium`

### Layout
`Layout.tsx` already has `pb-20` — sufficient for floating bar clearance, no change.

### Files to change
- `src/components/layout/BottomNav.tsx`
