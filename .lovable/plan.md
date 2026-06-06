## Goal
Keep the logo's original colors in dark mode (no inversion).

## Change
In `src/components/layout/Header.tsx`, remove the `dark:invert dark:brightness-0 dark:contrast-200` classes from the logo `<img>` on lines 121 and 271. Keep sizing classes intact.

## Out of scope
- `Footer.tsx` logo keeps its `brightness-0 invert` because the footer background is always teal (theme-independent) and the user's screenshot shows it rendering correctly. Update memory note about logo inversion later if needed.
