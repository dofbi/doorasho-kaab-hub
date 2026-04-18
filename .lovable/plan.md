
## Plan: Improve Hero content readability

### Issue
After adding the layered overlay, the hero text/buttons can still feel low-contrast against busy background images or the gradient hero — especially the subtitle (`text-white/80`) and the `hero-outline` buttons (translucent white border on a sometimes-light area of the image).

### Changes

**1. `src/components/shared/HeroSection.tsx`**
- Strengthen the directional overlay so the bottom (where text sits) reaches near-opaque: bump bottom stop from `0.95` → `1.0` and shift the midpoint darker (`0.7` → `0.8`).
- Add a soft text-shadow utility on the content wrapper so titles/subtitles stay legible over any image: `style={{ textShadow: '0 2px 12px rgba(0,0,0,0.45)' }}` on the inner `container-app` div.
- Keep the grid/vignette layers as-is.

**2. `src/pages/Index.tsx`** (and other public pages with the same pattern)
- Bump subtitle opacity from `text-white/80` → `text-white/90` for better contrast.
- Files to update: `Index.tsx`, `Learn.tsx`, `Resources.tsx`, `Updates.tsx`, `VoterGuide.tsx`, `Report.tsx`, `Track.tsx`, `DynamicPage.tsx` — only the hero subtitle line, not body content.

**3. `src/components/ui/button.tsx` — `hero-outline` variant**
- Increase contrast: `bg-white/10` → `bg-white/15`, `border-white/20` → `border-white/40`, add subtle shadow `shadow-lg shadow-black/10` so buttons lift off busy backgrounds.

### Out of scope
- Changing hero background colors or layout.
- Page Builder hero variants in `PagePreview.tsx` (separate styling system).
