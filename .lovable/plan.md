
The user dropdown (avatar menu) and any nav dropdowns in the desktop header render via Radix `DropdownMenu`, which uses default `z-50`. Leaflet panes go up to z-index 700, so the dropdown content appears behind the map.

### Fix
Bump `DropdownMenuContent` z-index from `z-50` to `z-[1100]` globally in `src/components/ui/dropdown-menu.tsx`. Using 1100 keeps it above the header (`z-[1000]`) and Sheet (`z-[1000]`), and above all Leaflet panes.

### Files to change
- `src/components/ui/dropdown-menu.tsx` — change `z-50` → `z-[1100]` on `DropdownMenuContent` (and `DropdownMenuSubContent` for consistency)
