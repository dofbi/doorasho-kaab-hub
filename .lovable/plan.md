
Add iOS safe-area inset padding to the bottom navigation so it sits above the home indicator on notched devices.

### Change
In `src/components/layout/BottomNav.tsx`, replace the existing `safe-area-pb` class on the `<nav>` with an inline style:
```tsx
style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
```

This guarantees the iOS safe-area inset is applied (no dependency on a custom Tailwind utility being defined).

### Also update Layout
In `src/components/layout/Layout.tsx`, the `<main>` currently uses `pb-20` for bottom-nav clearance. Update to:
```tsx
<main
  className="flex-1 lg:pb-0"
  style={{ paddingBottom: "calc(5rem + env(safe-area-inset-bottom))" }}
>
```
So content also clears the home indicator area.

### Files
- Edit: `src/components/layout/BottomNav.tsx`
- Edit: `src/components/layout/Layout.tsx`
