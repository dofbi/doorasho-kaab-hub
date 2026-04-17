
## Plan: Restyle Hero section to match Settings page header

Change the `HeroSection` component in `src/pages/DynamicPage.tsx` (line ~96-132) from a large centered colored hero into a clean, left-aligned page header matching the Settings page style.

### Changes to `HeroSection` in `src/pages/DynamicPage.tsx`

**Before** (big colored hero, centered, white text on primary bg):
- `py-20 md:py-32`, `bg-primary`, `text-primary-foreground`, centered text, `text-4xl md:text-6xl` heading.

**After** (Settings-style header):
- Section: `py-8 md:py-12 border-b bg-background` (no colored bg, no overlay).
- Container: left-aligned (`container-app`, drop `text-center`).
- Title: `text-2xl md:text-3xl font-bold text-foreground` — no icon (Settings uses one because it's a settings page; dynamic pages don't have a fixed icon, so omit it for cleanliness).
- Subtitle/content: `text-muted-foreground mt-1` (smaller, muted, left-aligned).
- CTA button: keep as-is but use default `variant` (not `secondary`), placed below subtitle with `mt-4`.
- Background image support: keep optional — when `background_image` is set, still render it with the dark overlay + white text fallback so admins who intentionally set a hero image don't lose that capability. When no image, use the new clean style.

### Logic
```tsx
const hasImage = !!settings.background_image;

if (hasImage) {
  // existing colored hero behavior (kept for backward compatibility)
} else {
  return (
    <section className="py-8 md:py-12 border-b bg-background">
      <div className="container-app">
        {title && <h1 className="text-2xl md:text-3xl font-bold text-foreground">{title}</h1>}
        {content && <p className="text-muted-foreground mt-1">{content}</p>}
        {ctaText && settings.cta_link && (
          <Button className="mt-4" asChild>
            <Link to={settings.cta_link}>{ctaText}</Link>
          </Button>
        )}
      </div>
    </section>
  );
}
```

### Out of scope
- No changes to other section types (Content, CTA, etc.) or to the custom `HeroSection` shared component used on system pages.
- No DB / settings schema changes.

### Note on Visual Edits
Simple class tweaks like padding, text size, alignment, or background color on a static element can be done instantly for free using **Visual Edits** (Edit button at the bottom-left of the chat box) — no need to spend a prompt on them.
