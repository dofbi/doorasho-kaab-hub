
The selected element is the `/learn` filter bar. The previous fix already added `flex-nowrap` + `shrink-0` so chips scroll horizontally. "Remove stack" most likely means: drop the leading `Filter` funnel icon so the chips sit alone in a clean horizontal row (no icon + chips visual stack).

## Plan

Edit `src/pages/Learn.tsx` filter section (around lines 113-130):

1. Remove the `<Filter className="h-4 w-4 text-muted-foreground shrink-0" />` element from the chip row.
2. Remove the now-unused `Filter` import from `lucide-react`.

Result: filter bar shows only the category chips in a single horizontal scrollable row — no icon "stacked" beside them.

## File touched
- `src/pages/Learn.tsx`
