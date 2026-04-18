
## Plan: Make Hero section text white in dark mode

### Issue
Hero sections (gradient, image, color variants) use `text-primary-foreground` which adapts to the theme. In dark mode, `--primary-foreground` may resolve to a dark color, making hero text hard to read against the dark/gradient hero background which stays visually "dark".

Hero backgrounds (gradient/image/color overlay) are intentionally dark in both themes, so the text on top should always be white regardless of theme.

### Changes

**1. `src/components/shared/HeroSection.tsx`**
- Replace `text-primary-foreground` with `text-white` on the `<section>` wrapper. This affects the public site hero used on Home, Learn, Resources, Voter Guide, Updates, Report, Track.

**2. `src/components/admin/PagePreview.tsx`** (Page Builder hero variants)
- `HeroSection` (image variant): change `text-primary-foreground` → `text-white`
- `HeroSection` (color variant): change `text-primary-foreground` → `text-white`
- `HeroSection` (gradient variant — default): change `text-primary-foreground` → `text-white`
- `HeroSection` (clean variant): leave as-is — uses `bg-background` + `text-foreground`, which is correct (light text on dark bg in dark mode automatically).
- `CTASection`: also uses dark background → change `text-primary-foreground` → `text-white`.

**3. `src/pages/DynamicPage.tsx`** (and any other page that renders hero sections inline)
- Audit and apply the same swap if it has its own hero rendering with `text-primary-foreground` over a colored/image bg.

### Out of scope
- Changing the hero background colors themselves.
- The "clean" hero style (already theme-aware by design).
- Body content sections — they correctly use semantic tokens.
