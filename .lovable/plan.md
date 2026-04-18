
## Plan: More professional Hero background

### Context
The selected element is the overlay `<div>` inside `src/components/shared/HeroSection.tsx` (line 20 area) — the dark layer sitting on top of the hero background image. Currently when no background image is set, the hero uses `gradient-hero` (a flat brand gradient) plus a faint SVG dot pattern. When an image *is* set, it uses a single flat color overlay (`#1a1a2e` at 0.7 opacity by default).

This reads as flat/heavy. A more professional look = layered depth: a subtle directional gradient overlay (darker at bottom for text contrast), a soft vignette, and a refined noise/grid texture instead of the current dot pattern.

### Changes

**`src/components/shared/HeroSection.tsx`**

1. **Image-backed hero** — replace the single flat overlay div with two stacked layers:
   - Layer A: directional gradient overlay (top: lighter, bottom: darker) using the configured `overlay_color` so admin customization is preserved. Example: `linear-gradient(180deg, color/40%, color/85%)`.
   - Layer B: subtle radial vignette (`radial-gradient(ellipse at center, transparent 0%, black/30% 100%)`) for focus.
   - Keep `overlay_opacity` as a multiplier on layer A so the admin slider still works.

2. **No-image hero (default gradient)** — upgrade `gradient-hero`:
   - Add a layered look: base gradient + a soft radial highlight in the top-left + a finer grid/noise texture (replace the chunky dot SVG with a subtler 1px grid or noise pattern at lower opacity ~0.04).
   - Add a bottom fade to `background` color so the hero blends into the page instead of cutting hard.

3. Keep all existing props (`hero.background_image`, `overlay_color`, `overlay_opacity`) working — purely visual upgrade, no API change.

### Out of scope
- Changing `gradient-hero` token in `index.css` (we'll layer on top in the component to avoid affecting other usages).
- Page Builder's own hero variants in `PagePreview.tsx` (admin can already pick gradient stops there).

### Visual Edits tip
For quick visual tweaks like this, the **Visual Edits** tool lets you adjust colors/opacity on selected elements directly without spending credits.
