## Goal
In `src/pages/ArticleDetail.tsx`, transform `<img>` tags inside the sanitized article body so they render as a responsive thumbnail grid with a click-to-open lightbox. The featured image at the top stays large and unchanged.

## Approach
1. Parse the sanitized body HTML with `DOMParser` inside a `useMemo`.
2. Extract all `<img>` elements: collect `{ src, alt, caption }` (caption from adjacent `<figcaption>` when present) into a `galleryImages` array, then remove them (and their wrapping `<figure>`) from the DOM.
3. Render the cleaned HTML via `dangerouslySetInnerHTML` as before (text/links/lists preserved).
4. Below the body text, render a thumbnail grid (reusing the existing `ImageLightbox` component from `src/components/shared/ImageLightbox.tsx`, same pattern as `ImageGallerySection.tsx`):
   - Grid: `grid-cols-2 sm:grid-cols-3 md:grid-cols-4`, `aspect-square`, rounded, hover zoom + `ZoomIn` icon overlay.
   - Click sets `openIdx`; lightbox handles prev/next.
5. If no body images exist, skip the grid entirely (no empty section).

## Out of scope
- Featured image stays as the large hero at the top.
- No changes to `ArticlePreview.tsx` (admin preview) unless requested later.
- No changes to sanitizer allowlist or DB.

## Files
- `src/pages/ArticleDetail.tsx` — parse body, extract images, render cleaned HTML + thumbnail grid + `ImageLightbox`.
