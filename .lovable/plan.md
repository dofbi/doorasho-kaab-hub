## Goal
Let admins paste raw HTML (with links, images, inline styles) into the footer copyright fields and have it render correctly on the site — fixing the current issue where pasted HTML shows as escaped text wrapped in backticks.

## Root Cause
The footer copyright fields currently use the TipTap-based `RichTextEditor`. When raw HTML markup is pasted directly into TipTap, it interprets the text as inline `code` content rather than parsing it as HTML, so the stored value ends up as escaped `<a href=...>` markup (visible backticks/angle brackets in the rendered footer). The `Footer.tsx` sanitizer then faithfully renders that escaped string — so the fix must be at the input layer.

## Changes

### 1. `src/pages/admin/SiteSettings.tsx` (Footer tab — copyright fields only)
- Replace the two `RichTextEditor` instances for `copyright_text` (English) and `copyright_text_so` (Somali) with a plain `Textarea` (`@/components/ui/textarea`), `rows={5}`, monospace class (`font-mono text-sm`).
- This stores exactly what the admin pastes — no auto-escaping, no editor reinterpretation.
- Keep labels unchanged. Update the helper hint to: "Paste raw HTML (links, `<img>`, inline styles allowed). Scripts are stripped automatically."
- Remove the now-unused `RichTextEditor` import if no other field on the page uses it (verify before removing).

### 2. `src/components/layout/Footer.tsx`
- No structural change needed — `sanitizeHtml(copyrightText)` + `dangerouslySetInnerHTML` already correctly renders HTML.
- Confirm `src/lib/sanitize.ts` allows the tags/attrs the user needs: `<a>`, `<img>`, `style`, `target`, `rel` — all already in the allow-list. Inline `style="max-width:1em;..."` on `<img>` will pass through.

### 3. One-time cleanup of the currently-broken stored value
The existing `site_settings.footer.copyright_text` row contains the escaped/backtick-wrapped HTML. After the editor change, the admin can simply re-paste the correct HTML and save — no migration required. (If preferred, we can run a tiny SQL update to clear the field; will confirm with the user before doing that.)

## Why a Textarea and not "fix TipTap"
TipTap can be configured to parse pasted HTML, but it will still normalize/strip attributes (e.g. inline `style` on `<img>`, custom classes) according to its schema — which would keep breaking Creative Commons-style snippets that rely on inline styles. A plain textarea + DOMPurify on render is the standard, reliable pattern for "let an admin paste an HTML snippet" use cases and matches how the field is actually being used.

## Security
All output continues to pass through `sanitizeHtml` (DOMPurify), which strips `<script>`, event handlers, and `javascript:` URLs, and forces `rel="noopener noreferrer"` + `target="_blank"` on external links. Safe.
