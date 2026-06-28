## Goal
Let admins put rich HTML (links, bold, line breaks, etc.) into the footer copyright text instead of plain text only, and render it safely on the site.

## Changes

### 1. Admin editor — `src/pages/admin/SiteSettings.tsx` (Footer tab)
- Replace the two plain `<Input>`/`<Textarea>` fields for `copyright_text` (English) and `copyright_text_so` (Somali) with the existing `RichTextEditor` component (`src/components/admin/RichTextEditor.tsx`), already used elsewhere for HTML content.
- Keep the same field labels and save logic — the editor outputs an HTML string into the same `copyright_text` / `copyright_text_so` columns, so no DB migration is needed.
- Add a small helper hint below the field: "HTML allowed (links, bold, line breaks)."

### 2. Footer rendering — `src/components/layout/Footer.tsx`
- Import `sanitizeHtml` from `@/lib/sanitize` (existing DOMPurify wrapper).
- Replace the current `<p>{copyrightText}</p>` (line ~222) with a `<div>` that renders sanitized HTML via `dangerouslySetInnerHTML={{ __html: sanitizeHtml(copyrightText) }}`.
- Keep the existing typography/centering classes so the visual style is unchanged for plain-text values. Wrap with the Tailwind `prose prose-sm prose-invert max-w-none` classes so links/bold inherit footer styling (per project rich-text convention).

### 3. No other surfaces
- The copyright string isn't used anywhere else, so no additional rendering sites need updates.
- No schema/migration changes; existing plain-text values continue to render correctly (sanitizer passes them through unchanged).

## Security
All output passes through `sanitizeHtml`, which strips scripts/event handlers and forces `rel="noopener noreferrer"` + `target="_blank"` on external links. Safe to expose as a footer field.
