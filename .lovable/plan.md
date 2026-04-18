
The Ambassadors Archive details modal is too large and the photo is cropped. Mirror the smaller, scrollable, photo-friendly modal already used in `AmbassadorsArchiveSection.tsx`.

## Plan

Edit the Dialog in `src/pages/AmbassadorsArchive.tsx` (lines 286-389):

1. **Smaller + scrollable**: change `DialogContent` from `max-w-2xl p-0 overflow-hidden` to `max-w-md p-0 overflow-hidden max-h-[85vh] overflow-y-auto`.
2. **Full photo view**: replace the fixed-height `h-56` cropped header with an `aspect-square` container using `object-contain` on a muted background so the entire profile photo is visible (no cropping). Remove the dark gradient overlay so the image isn't dimmed.
3. **Click-to-zoom**: add a `Maximize2` button + `cursor-zoom-in` on the image that opens an `ImageLightbox` (already imported pattern in `AmbassadorsArchiveSection.tsx`) for a true full-screen view.
4. **Tighten spacing** to fit the smaller width: `p-6 md:p-8` -> `p-5`, header `text-2xl md:text-3xl` -> `text-xl`, info grid cells `p-3` -> `p-2.5`, section gaps `mb-5/6` -> `mb-4`. Add `truncate`/`shrink-0` to header to handle the narrower width.
5. **Imports**: add `Maximize2` from `lucide-react` and `ImageLightbox` from `@/components/shared/ImageLightbox`; add `lightboxOpen` state.

Result: compact modal (max-w-md, 85vh scroll) showing the full profile photo uncropped, with a button to view it fullscreen via the lightbox — matching the section component's behavior.

## File touched
- `src/pages/AmbassadorsArchive.tsx`
