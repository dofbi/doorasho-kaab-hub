
The user wants new page-builder section types for videos, events, and image galleries, integrated into the existing modular Page Builder system.

## Plan: Add Video, Event & Gallery Sections to Page Builder

### New Section Types (6 total)

1. **Featured Videos Carousel** (`featured_videos`) — horizontal carousel of video cards with thumbnail, title, date, play overlay. Click opens lightbox modal with embedded player (YouTube/Vimeo/MP4).
2. **Video Grid** (`video_grid`) — responsive grid (2/3/4 cols) of video thumbnails with same lightbox behavior. Used for "Trending" use case.
3. **Events Carousel** (`events_carousel`) — horizontal carousel of upcoming event cards (image, title, date, time, location, optional CTA).
4. **Events Grid** (`events_grid`) — responsive grid with tabs/toggle for "Upcoming" vs "Past" events (auto-split by date).
5. **Image Gallery** (`image_gallery`) — masonry/grid layout with hover zoom effect and full-screen lightbox with prev/next navigation.

### Architecture (follows existing patterns)

Each section gets:
- **Renderer**: `src/components/sections/<Name>Section.tsx` — public-facing component with framer-motion animations, embla carousels, shadcn Dialog for lightbox, full Somali/English support via `LanguageContext`
- **Editor**: `src/components/admin/section-editors/<Name>Editor.tsx` — admin form to add/remove/reorder items with all fields (title, title_so, image, video URL, date, location, etc.)
- **Wiring**:
  - Register in `src/components/sections/index.ts` and `SectionRenderer.tsx`
  - Register editor in `src/components/admin/section-editors/index.ts`
  - Add type labels to `PageBuilder.tsx` "Add Section" menu

### Technical Details

- **Carousels**: reuse existing `embla-carousel-react` (`@/components/ui/carousel`)
- **Lightbox**: shadcn `Dialog` with arrow-key navigation for galleries; for video lightbox, render iframe (YouTube/Vimeo embed URL parsing) or `<video>` tag for MP4
- **Date handling**: `date-fns` for formatting; events grid splits on `new Date(event.date) < new Date()`
- **Animations**: framer-motion stagger for grid items on scroll-into-view (`useInView`); hover scale on cards (already a project pattern)
- **Responsive**: mobile = 1 col / 1.2 slides visible, tablet = 2 cols, desktop = 3-4 cols. All cards use `rounded-xl`, `shadow-lg hover:shadow-xl`
- **Dark mode**: already supported globally via `next-themes` and CSS tokens — sections use semantic colors (`bg-card`, `text-foreground`, `border-border`)
- **SEO**: semantic HTML (`<section>`, `<article>`, `<time datetime>`), descriptive `alt` on images, lazy loading on thumbnails
- **Settings shape** (jsonb, no DB migration needed):
  - Videos: `{ videos: [{title, title_so, thumbnail, video_url, date, duration}], columns, autoplay }`
  - Events: `{ events: [{title, title_so, image, date, time, location, location_so, link}], show_past, columns }`
  - Gallery: `{ images: [{src, alt, alt_so, caption, caption_so}], columns, layout: 'grid'|'masonry' }`

### Files to Create
- `src/components/sections/FeaturedVideosSection.tsx`
- `src/components/sections/VideoGridSection.tsx`
- `src/components/sections/EventsCarouselSection.tsx`
- `src/components/sections/EventsGridSection.tsx`
- `src/components/sections/ImageGallerySection.tsx`
- `src/components/admin/section-editors/FeaturedVideosEditor.tsx`
- `src/components/admin/section-editors/VideoGridEditor.tsx`
- `src/components/admin/section-editors/EventsCarouselEditor.tsx`
- `src/components/admin/section-editors/EventsGridEditor.tsx`
- `src/components/admin/section-editors/ImageGalleryEditor.tsx`
- `src/components/shared/VideoLightbox.tsx` (shared by both video sections)
- `src/components/shared/ImageLightbox.tsx` (shared by gallery)

### Files to Edit
- `src/components/sections/index.ts` + `SectionRenderer.tsx` — register new types
- `src/components/admin/section-editors/index.ts` — register new editors
- `src/pages/admin/PageBuilder.tsx` — add new section types to "Add Section" menu with icons & labels

### Out of Scope
- No new DB tables (sections settings are jsonb on existing `page_sections` table)
- No backend video upload — videos referenced by URL (YouTube/Vimeo/direct MP4)
- Image uploads use the existing storage bucket pattern (same as hero image upload)
