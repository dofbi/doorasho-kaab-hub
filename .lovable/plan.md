
## Plan: Darken footer further in dark mode

Currently dark mode footer uses `dark:bg-sidebar-background` (`215 30% 8%`). User still finds it too bright.

### Change
**`src/components/layout/Footer.tsx`** — root `<footer>`:
- Replace `dark:bg-sidebar-background` with `dark:bg-background` (the page's true dark base, even darker), and add a subtle `dark:border-t dark:border-border` to keep the footer visually separated from the page above.
- Keep `dark:text-sidebar-foreground` (near-white) for text contrast.

Light mode untouched.
