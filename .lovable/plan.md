
The user wants the new gradient hero design (currently hardcoded in `DynamicPage.tsx`'s `HeroSection`) to be reusable when admins create new pages — i.e. selectable/configurable from the Page Builder.

Looking at the current code:
- `DynamicPage.tsx` HeroSection has 3 implicit styles: gradient (default), background-image (with overlay), background-color.
- Admins edit hero settings via the page builder section editor — settings like `background_image`, `background_color`, `cta_text`, `cta_link` are already stored in `section.settings` JSONB.
- There is no "hero style" picker today.

Goal: let admins pick a hero style preset per page so the new gradient design is easy to reuse.

## Plan: Add reusable Hero style presets to Page Builder

### 1. Add a `hero_style` setting to hero sections
Extend `SectionSettings` with `hero_style?: 'gradient' | 'image' | 'color' | 'clean'`:
- **gradient** (new default): `bg-gradient-to-r from-primary to-primary/70`, left-aligned, white text — the design just built.
- **image**: uses `background_image` + dark overlay, centered, white text (existing image behavior).
- **color**: solid `background_color`, centered, white text (existing color behavior).
- **clean**: `bg-background` + `border-b`, left-aligned, dark text (the Settings-style header).

### 2. Update `HeroSection` in `src/pages/DynamicPage.tsx`
Replace current if/else with a `switch (settings.hero_style ?? 'gradient')` that renders the right layout. Keep existing fields (`title`, `content`, `cta_text`, `cta_link`, `background_image`, `background_color`) working as today for backward compatibility — older pages without `hero_style` default to `gradient`.

### 3. Add Hero style picker to the section editor
Find the hero editor (likely inside `src/components/admin/SectionWidgetManager.tsx` or `src/pages/admin/PageBuilder.tsx` — needs a quick check) and add a `<Select>` labeled "Hero style" with the 4 options. Show/hide the `background_image` and `background_color` fields conditionally based on the chosen style (image fields only for `image`, color picker only for `color`).

### 4. Mirror the change in `PagePreview`
`src/components/admin/PagePreview.tsx` has its own `HeroSection` copy — update it the same way so the admin preview matches the live page.

### Files to edit
- `src/pages/DynamicPage.tsx` — refactor HeroSection into 4 style branches.
- `src/components/admin/PagePreview.tsx` — same refactor for preview parity.
- Hero section editor file (locate during implementation — likely `PageBuilder.tsx` inline editor or a dedicated `HeroEditor.tsx`) — add style `<Select>` + conditional fields.

### Out of scope
- No DB migration (settings is already JSONB, new key is additive).
- No new gradient presets / color picker for the gradient itself — single preset for now. Can be added later.
- Other section types unchanged.
