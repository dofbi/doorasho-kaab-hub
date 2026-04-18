
The user wants the Learn page filter bar to scroll **with the page** instead of staying pinned at the top. Currently the wrapper has `sticky top-16 z-40` (line ~111 of `src/pages/Learn.tsx`), which pins it under the header when scrolling.

## Plan

Edit `src/pages/Learn.tsx` filter section wrapper:

- Remove `sticky top-16 z-40` from the `<section>` so the filter bar scrolls naturally with the page content.
- Keep the border, background, and inner horizontal-scroll behavior intact.

Optionally apply the same change to Resources and Updates pages if they also use sticky filter bars — but only Learn was requested, so leave those untouched unless asked.

## File touched
- `src/pages/Learn.tsx`
