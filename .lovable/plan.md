## Goal
On the public Article Details page, render images embedded in the article body as a compact thumbnail gallery (click → lightbox) instead of large inline images.

## Approach

1. **Extract images from body HTML** in `src/pages/ArticleDetail.tsx`:
   - After `sanitizeHtml(article.body)`, parse with `DOMParser`.
   - Collect all `<img>` (src, alt, and nearest `<figcaption>` as caption).
   - Remove those `<img>` nodes plus any now-empty wrapping `<p>` / `<figure>`.
   - Serialize the cleaned HTML back for the prose block.
   - Wrap in `useMemo` keyed on `article.body`.

2. **Thumbnail gallery** below the body:
   - Grid `grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2`, `aspect-square`, `object-cover`, rounded, hover zoom overlay.
   - Reuse existing `ImageLightbox` from `src/components/shared/ImageLightbox.tsx` for click-to-expand + keyboard nav.
   - Skip section entirely when no body images exist.

3. **Featured image** at the top stays unchanged.

4. **Admin preview** (`src/components/admin/ArticlePreview.tsx`): apply the same extraction + thumbnail gallery so the preview matches the public page.

## Technical notes

- Purely presentational — no DB, schema, or i18n changes.
- Reuses `ImageLightbox` / `LightboxImage`; no new lightbox code.
- Sanitization stays via `sanitizeHtml` before parsing.

## Files to change

- `src/pages/ArticleDetail.tsx`
- `src/components/admin/ArticlePreview.tsx`
