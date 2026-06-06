## Goal
Footer logo keeps original colors (no inversion) regardless of theme.

## Change
In `src/components/layout/Footer.tsx` line 84, remove `brightness-0 invert` from the logo `<img>` className. Keep sizing classes (`h-10 max-w-[180px] object-contain`).
