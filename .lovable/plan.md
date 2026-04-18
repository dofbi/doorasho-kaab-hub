
Float the bottom nav with 16px gaps from screen edges instead of edge-to-edge.

### Change in `src/components/layout/BottomNav.tsx`
Update the `<nav>` classes:
- Replace `bottom-0 left-0 right-0` → `bottom-4 left-4 right-4`
- Add `rounded-2xl` for floating card look
- Remove `border-t` (use full `border` instead) and keep shadow
- When hidden, use `translate-y-[150%]` so it fully clears the viewport including the bottom gap

### Layout clearance in `src/components/layout/Layout.tsx`
Bump main padding to account for the floating gap:
```tsx
style={{ paddingBottom: "calc(6rem + env(safe-area-inset-bottom))" }}
```

### Files
- Edit: `src/components/layout/BottomNav.tsx`
- Edit: `src/components/layout/Layout.tsx`
