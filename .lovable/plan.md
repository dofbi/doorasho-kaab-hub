
The mobile nav drawer (Sheet) and its overlay both use `z-50`, but Leaflet map panes use z-index 400–700, so the map punches through both the dark overlay and the drawer panel.

### Fix
Pass `className="z-[1000]"` to the Sheet overlay and content so they sit above any Leaflet pane. Easiest scoped fix: target the only consumer affected (mobile nav on `/voter-guide`) by adding the class on the `<SheetContent>` in `Header.tsx`, and also bump `SheetOverlay` since it's a paired backdrop.

Two options — I'll do the global fix (safer, fixes any other Sheet that ever sits over a map):

**`src/components/ui/sheet.tsx`**
- `SheetOverlay`: change `z-50` → `z-[1000]`
- `sheetVariants` base: change `z-50` → `z-[1000]`

This keeps Sheets above Leaflet everywhere without touching every call site. No other side effects expected — Sheets are top-level modal surfaces and `1000` is still below toasts/sonner if those are higher (they're not affected since they portal separately).

### Files to change
- `src/components/ui/sheet.tsx` — bump overlay + content z-index from `z-50` to `z-[1000]`
