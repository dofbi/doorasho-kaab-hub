
## Plan: Dark mode logo + text color fix in header

### Issue
In dark mode the header logo (dark/colored image on dark background) is hard to see, and any text rendered with hardcoded near-black colors stays dark.

### Changes

**1. `src/components/layout/Header.tsx`**
- Apply a CSS filter to the logo `<img>` (both desktop and mobile sidebar instances) so it renders white in dark mode:
  - Add class: `dark:invert dark:brightness-0 dark:contrast-200`
  - This is the standard approach for monochrome-ish logos and matches the pattern noted in `mem://style/branding-logo`.
- Audit text classes — most are already `text-foreground` / `text-muted-foreground` (theme-aware). The only hardcoded colors I'll change:
  - `logoText` span fallback in mobile sidebar uses `text-foreground` (already fine — confirm).
- No changes needed for nav links (already use semantic tokens).

**2. No other files**
- `ThemeToggle`, `AdminLayout`, etc. already use semantic Tailwind tokens.

### Notes
- The `dark:invert` filter works well for dark logos on light bg → white on dark bg. If the logo is already light/colored, user can revisit. Per branding memory, this CSS-inversion pattern is the established approach.

### Out of scope
- Uploading a separate dark-mode logo variant (could be a follow-up if inversion looks wrong for the specific logo).
- Auditing non-header pages for hardcoded colors.
