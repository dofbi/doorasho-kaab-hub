# Article Gallery Enhancement

Add a dedicated Gallery field on articles AND allow inserting gallery blocks inline in the body. Remove the current auto-extract behavior.

## Changes

### 1. Data model
- Store gallery images in `content_items.metadata.gallery` as `[{ src, alt, caption? }]`. No migration needed (metadata is JSONB).

### 2. Admin — `src/pages/admin/ContentForm.tsx` (news content type)
- Add a **Gallery Manager** panel: multi-upload to the existing content images bucket, reorder (dnd-kit), remove, edit alt/caption.
- Persists to `metadata.gallery`.

### 3. Admin — `src/components/admin/RichTextEditor.tsx`
- Add a toolbar button "Insert gallery" that inserts a placeholder token in the body:
  `<div data-gallery="inline" data-ids="1,3,5"></div>` (indices reference `metadata.gallery`).
- Simple picker dialog: choose which gallery images (by thumbnail) go in this inline block. Multiple inline blocks allowed, each with its own subset.
- Sanitizer (`src/lib/sanitize.ts`): allow `div[data-gallery][data-ids]`.

### 4. Public — `src/pages/ArticleDetail.tsx` and `src/components/admin/ArticlePreview.tsx`
- **Remove** `extractBodyImages` usage and the auto-generated bottom gallery.
- New renderer: split sanitized body on `<div data-gallery="inline" ...>` markers, render prose segments and `<GalleryGrid images={subset} />` in order.
- If `metadata.gallery` exists but no inline markers are present, render one grid at the end of the body (fallback so a user who only fills the gallery field still sees it).
- Reuse existing `ImageLightbox` for click-to-open.

### 5. Cleanup
- Keep `src/lib/extractBodyImages.ts` in place but stop importing it (safe to delete later).

## Technical notes
- Placement "at a custom position" is driven by the inline `<div data-gallery>` marker the editor inserts.
- Thumbnails: reuse the existing grid styling (`grid-cols-3 sm:grid-cols-4 md:grid-cols-5`, aspect-square, hover zoom).
- Lightbox array is the subset for that block, so navigation stays scoped to the block the user clicked.
- No changes required to the DB schema, RLS, or edge functions.

## Out of scope
- Captions rendering under thumbnails (can be added later; data model supports it).
- Applying the same feature to non-news content types.
