
## Plan: Tone down footer in dark mode

### Issue
Footer uses `bg-primary`. In dark mode, `--primary` is `175 60% 50%` (bright teal), making the whole footer glow. Should be a calm dark surface instead.

### Change

**`src/components/layout/Footer.tsx`** (root `<footer>` element)
- Change `bg-primary text-primary-foreground` → `bg-primary text-primary-foreground dark:bg-sidebar-background dark:text-sidebar-foreground`
- This reuses the existing dark sidebar token (`215 30% 8%` — deep navy) which already pairs with the rest of the dark UI. Light mode is unchanged.

Inner subtle elements that reference `primary-foreground/10`, `/20`, `/60`, `/70` continue to work because in dark mode `--sidebar-foreground` is also near-white (`210 20% 98%`), so the same opacity ramps render correctly on the new dark background.

### Out of scope
- Light mode footer (stays brand navy).
- Token changes in `index.css`.
