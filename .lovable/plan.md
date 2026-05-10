## Problem

When you add or edit a **Hero** (or Content / CTA) section on a system page (Home, Updates, Resources, Track, Learn, Voter Guide, Report) in the admin page builder, the changes never appear on the public site.

Root cause: those system routes are hardcoded React pages (e.g. `src/pages/Index.tsx`, `Updates.tsx`, `Resources.tsx`, `Track.tsx`). They fetch additional sections via `useSystemPageSections` and render them through `SectionRenderer`. But `SectionRenderer` explicitly returns `null` for `hero`, `content`, and `cta`:

```ts
case 'hero':
case 'content':
case 'cta':
  // Handled in DynamicPage
  return null;
```

Those types are only rendered inside `DynamicPage.tsx`, which is used for custom (non‑system) pages. So edits to system page heroes are saved to the DB but never displayed.

Note: the Home page has its **own** hero coming from `site_settings` (`useHomePageSettings`). That one keeps working — the missing piece is page‑builder hero/content/cta sections.

## Fix

1. **Extract the three section components** currently defined inline in `src/pages/DynamicPage.tsx` (`HeroSection`, `ContentSection`, `CTASection`) into shared files under `src/components/sections/`:
   - `PageHeroSection.tsx` (renamed to avoid clashing with `shared/HeroSection.tsx` used by Home)
   - `PageContentSection.tsx`
   - `PageCTASection.tsx`
   
   Keep the exact same visuals (gradient/image/color/clean variants, sanitized HTML for content, localized CTA text).

2. **Update `src/components/sections/SectionRenderer.tsx`** to render those three types via the new lazy‑loaded components, using the section's `title`, `content`, and `settings` plus the current `language` from `LanguageContext`. Remove the early `return null` for `hero`/`content`/`cta`.

3. **Update `src/pages/DynamicPage.tsx`** to import and use the extracted components instead of the local copies, so custom pages keep rendering identically.

4. **Verify** with the existing `scripts/e2e-pages-check.mjs` and a manual check: add/edit a hero section on the Updates system page in admin → confirm it shows up on `/updates` after publish, and confirm `/some-custom-page` still renders correctly.

## Out of scope

- No DB or RLS changes.
- No change to the Home hero coming from `site_settings`; page‑builder hero sections will render **in addition**, below the built‑in hero/stats/quick‑actions, in the same slot where other additional sections already render.
- No change to admin/page‑builder UI.
