## Goal
In the desktop header dropdown menus, hide the automatically added parent link (e.g. "Civic Education" appearing as the first item inside its own dropdown). Show only the child items the user configured. Mobile sheet drawer and BottomNav remain unchanged.

## Change
**File:** `src/components/layout/Header.tsx`

Remove the auto-injected parent link from the desktop dropdown content (lines 155–159):

```tsx
{link.href && link.href !== "#" && (
  <DropdownMenuItem asChild ...>
    <Link to={link.href}>{getNavLabel(link)}</Link>
  </DropdownMenuItem>
)}
```

The dropdown will then render only `visibleChildren`. The parent label remains visible as the dropdown trigger button itself, and clicking the trigger still opens the menu (navigation to the parent's `href` is no longer offered as a duplicate row).

## Untouched
- Mobile sheet `Collapsible` (lines 298–328) — parent link stays inside collapsible as requested.
- `BottomNav.tsx` — not modified.
- Default nav fallback, settings hooks, translations — unchanged.
