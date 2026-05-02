# Show News Images Fully (No Cropping)

The uploaded images have different aspect ratios (some wide, some portrait-ish). Currently the homepage "Recent News" cards, the Updates listing, and the Article detail hero use `object-cover` inside fixed-height/aspect-ratio boxes, which crops them.

## Goal
Display each news/article image in full — nothing cut off — while keeping card layouts tidy.

## Changes

### 1. `src/components/sections/RecentNewsSection.tsx` (homepage cards — the selected element)
- Replace fixed image heights (`h-48`, `h-64 lg:h-80`, `w-32 h-24`) with an `aspect-video` wrapper plus `bg-muted`.
- Switch the `<img>` from `object-cover` to `object-contain` so the whole image is visible (letterboxed on a neutral background when ratios differ).
- Remove the `hover:scale-105` zoom (it would crop on contain). Replace with a subtle opacity hover for feedback.

### 2. `src/pages/Updates.tsx` (News listing page)
- Same treatment for both the featured card and regular cards: `aspect-video` + `bg-muted` + `object-contain`.

### 3. `src/pages/ArticleDetail.tsx` (Article hero)
- Remove the cropping wrapper. Render the hero image at its natural ratio: `w-full h-auto` with `max-h-[80vh]` and `object-contain`, on a `bg-muted` rounded container so portraits don't blow up the page.

### 4. `src/components/admin/ArticlePreview.tsx`
- Match the public article: change `object-cover` to `object-contain` and add `bg-muted` so admins see the same uncropped result they're publishing.

## Result
- All news thumbnails and hero images display in full.
- Card grid stays uniform (cards are equal height because the image box is `aspect-video`); shorter images sit on a neutral muted background instead of being cropped.
- Article hero scales to the image's true proportions, capped at 80% of the viewport height.

## Files touched
- `src/components/sections/RecentNewsSection.tsx`
- `src/pages/Updates.tsx`
- `src/pages/ArticleDetail.tsx`
- `src/components/admin/ArticlePreview.tsx`

If you'd prefer **no letterbox bars at all** (cards resize to each image's natural height, uneven card heights), say the word and I'll switch to that variant instead.