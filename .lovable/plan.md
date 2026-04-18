
The user wants the bottom nav to match the reference (second/active example): edge-to-edge floating rounded card with the active item showing a soft rounded-square tile behind the icon AND its label shown next to/under it prominently, while inactive items show only icons.

Looking at the reference more carefully:
- Floating white pill with soft shadow, rounded corners (~2xl)
- Active item: light grey rounded-square tile containing icon + "Home" label inline (or icon with bold label below)
- Inactive items: just outlined icons, no labels visible
- All items same row, evenly spaced

### Plan

**1. `src/components/layout/BottomNav.tsx`** — restructure:
- Outer `<nav>`: `fixed bottom-0 left-0 right-0 z-50 lg:hidden px-4 pb-4 safe-area-pb` (floating wrapper)
- Inner pill: `mx-auto max-w-md rounded-2xl bg-background border border-border shadow-lg flex items-center justify-around h-16 px-3`
- Each `<Link>`:
  - Active: rendered as a tile `flex items-center gap-2 px-3 py-2 rounded-xl bg-secondary` with icon (`text-primary`) + label (`text-xs font-semibold text-foreground`)
  - Inactive: `flex items-center justify-center p-2` with only the icon (`text-muted-foreground`), no label
- Remove the always-visible label under each icon

**2. `src/components/layout/Layout.tsx`**
- Bump `<main>` mobile padding from `pb-20` → `pb-24` so floating pill clears content.

Desktop unaffected (`lg:hidden`).

### Files to change
- `src/components/layout/BottomNav.tsx`
- `src/components/layout/Layout.tsx`
