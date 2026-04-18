
The user wants the ambassador details modal in `AmbassadorsArchiveSection.tsx` to be:
1. Smaller (more compact)
2. Scrollable when content overflows
3. Profile photo viewable in full (not cropped to a banner)

Currently the modal uses `max-w-2xl` with a `h-56` cropped banner image (object-cover). No scroll constraint, so on small screens long content can overflow.

## Plan

Update `src/components/sections/AmbassadorsArchiveSection.tsx`:

1. **Make modal smaller & scrollable**
   - Change `DialogContent` from `max-w-2xl` to `max-w-md`
   - Add `max-h-[85vh] overflow-y-auto` so the dialog scrolls vertically when content is long (consistent with the project's mobile dialog rule capping at 85vh).
   - Reduce inner padding from `p-6 md:p-8` to `p-5`.

2. **Full-view profile photo**
   - Replace the cropped `h-56 ... object-cover` banner with a click-to-zoom thumbnail OR an aspect-preserving `object-contain` view.
   - Best UX: show a moderate `aspect-square` preview using `object-cover` in the header, plus a "View full photo" action that opens the existing `ImageLightbox` component (already in the project at `src/components/shared/ImageLightbox.tsx`) for a true full-size view.
   - Add state `lightboxOpen` and render `<ImageLightbox>` when the user clicks the photo or a small expand button overlaid on it.
   - Keep fallback Avatar for ambassadors without a photo.

3. **Tighten spacing**
   - Reduce the stat grid gap and the section margins (`mb-6` → `mb-4`, `mb-5` → `mb-4`) to fit the smaller width nicely.

No DB or routing changes. Single file edit.

## File touched
- `src/components/sections/AmbassadorsArchiveSection.tsx`
