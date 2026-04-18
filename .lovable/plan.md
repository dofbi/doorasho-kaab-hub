
Apply the same fix to Resources and Updates filter bars: remove the leading `Filter` icon, ensure `flex-nowrap` + `shrink-0` so chips scroll horizontally instead of stacking.

## Files to edit

1. **`src/pages/Resources.tsx`** — locate the category filter bar, remove `<Filter />` icon and unused import, add `flex-nowrap` to wrapper and `shrink-0` to each chip button.

2. **`src/pages/Updates.tsx`** (lines 105-122) — same treatment: remove `<Filter />` icon from the chip row, drop `Filter` from `lucide-react` imports, add `flex-nowrap` to wrapper and `shrink-0` to each category button. Leave the Region select (with `Globe` icon) untouched since it's a separate control.

Result: Resources and Updates filter bars match Learn — single horizontal scrollable row of chips, no leading icon, no wrapping at narrow viewports.
