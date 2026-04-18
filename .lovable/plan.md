
The user selected the category filter bar on `/learn` (Line 115-116 of `src/pages/Learn.tsx`). On their viewport (1225px) the buttons are wrapping/stacking instead of scrolling horizontally.

Looking at current code:
```tsx
<div className="flex items-center gap-2 overflow-x-auto pb-2">
```
It already has `overflow-x-auto`, but `flex` items can shrink and wrap-like behavior happens because buttons don't have `shrink-0`. The category buttons need `whitespace-nowrap` (already present) AND the parent needs to prevent wrapping. Actually `flex` doesn't wrap by default — the issue is likely the buttons shrinking. Need `shrink-0` on each button so they keep their natural width and the container scrolls horizontally.

## Plan

Edit `src/pages/Learn.tsx` filter bar (around lines 113-130):

1. Add `shrink-0` to each category `<button>` so they don't compress.
2. Keep `overflow-x-auto` on the wrapper and add `scrollbar-hide` style or leave default.
3. Optionally add `flex-nowrap` on the parent flex for safety.

Result: filter chips stay one row and scroll horizontally on overflow instead of stacking.

## File touched
- `src/pages/Learn.tsx` (filter section only)
