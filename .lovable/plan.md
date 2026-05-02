# Show full news images without cropping

Currently news card and article images use `object-cover`, which crops portraits/landscapes that don't match the card's aspect ratio. We'll switch them to `object-contain` so the entire image is visible, with a neutral background filling any leftover space.

## Where this applies

The "selected element" is a card on the homepage's Recent News section, but the same cropping happens everywhere news images are shown. We'll fix all three places so behavior stays consistent.

## Changes

### 1. `src/components/sections/RecentNewsSection.tsx` (homepage Recent News cards)
- Change card image classes from `object-cover` to `object-contain`.
- Add a subtle background (`bg-muted`) on the image wrapper so empty space looks intentional.
- Keep hover scale effect.

### 2. `src/pages/Updates.tsx` (Updates listing — featured + regular cards)
- Replace `object-cover` with `object-contain` on both `<img>` tags (lines 169 and 218).
- Add `bg-muted` to the wrapper so letterboxing matches the card style.

### 3. `src/pages/ArticleDetail.tsx` (article hero image)
- Replace `object-cover` with `object-contain` (line 164).
- Remove `max-h-[500px]` (or keep it; image will simply fit within that height fully visible).
- Add `bg-muted` to wrapper for clean background.

## Notes

- We're keeping the fixed `aspect-video` containers so the page layout doesn't shift between articles. Portrait images will show with side bars; landscape images that match 16:9 will look unchanged.
- If you'd rather have cards resize to each image's natural ratio (no bars at all, but uneven card heights), say the word and we can switch to that approach instead.
