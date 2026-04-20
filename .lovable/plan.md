
## Goal
Add Print + Export controls to the admin Dashboard without changing its design. Clean print layout via `@media print`, plus PDF (browser print-to-PDF), PNG export of the dashboard area, and CSV export of recent incidents.

## Scope
Only `/admin` Dashboard page. Sidebar, top admin header, and other admin pages untouched on screen — but hidden when printing from the dashboard.

## Changes

### 1) `src/index.css` — global print styles
Append a `@media print` block:
- `body { background: white !important; color: black !important; }`
- Hide chrome by class: `.no-print, header, aside, nav, .dashboard-actions-bar { display: none !important; }`
- Show only `.print-area` cleanly: white bg, full width, no shadows.
- Page setup: `@page { size: A4; margin: 14mm; }` (landscape variant via `.print-landscape @page { size: A4 landscape; }` toggled by adding a class on `<html>` before printing).
- `.print-area .card-elevated { break-inside: avoid; box-shadow: none !important; border: 1px solid #e5e7eb; }`
- `.print-only { display: block; }` (hidden on screen).
- Charts: ensure SVG/recharts containers render at fixed width; avoid page-break inside chart cards.
- Page number footer via `@page { @bottom-right { content: "Page " counter(page); } }` (best-effort; browser-dependent).

### 2) `src/pages/admin/Dashboard.tsx` — header controls + print wrapper
- Add a new toolbar button group next to the date filter (or in `DashboardActions` header row): a **dropdown menu** (`DropdownMenu` from shadcn) labelled **Export** with a `Printer` icon trigger, options:
  - Print Dashboard → `window.print()`
  - Save as PDF → `window.print()` (user picks "Save as PDF" in dialog)
  - Export as PNG → uses `html-to-image` (already? check) or a tiny inline `htmlToCanvas` via `dom-to-image-more` — **no new deps**: use existing approach by rendering an SVG-only fallback. Plan: install `html-to-image` (lightweight, ~10kb). Captures `#dashboard-print-area` to PNG, downloads as `dashboard-YYYYMMDD.png`.
  - Export Recent Incidents CSV → builds CSV from `filteredIncidents` (id, tracking_code, title, status, type, priority, region, created_at), triggers download. No deps.
  - Toggle "Landscape mode" (checkbox item) → adds/removes `print-landscape` class on `<html>` so the next print uses landscape.
- Wrap the dashboard content in `<div id="dashboard-print-area" className="print-area">`.
- Add a `print-only` header block (hidden on screen) inside the print area:
  - Logo (from `useHeaderSettings().logo_url`)
  - "Incident Dashboard Report"
  - Generated: `new Date().toLocaleString()`
  - Active date range + filters summary
- Mark the existing `DashboardActions` row and Active Filters bar with `no-print` so they don't appear in the printout.

### 3) New file `src/lib/exportDashboard.ts`
Small helpers:
- `exportCSV(rows, filename)` — array→CSV with proper escaping, blob download.
- `exportPNG(elementId, filename)` — uses `html-to-image`'s `toPng`, downloads.
- `printDashboard({ landscape })` — toggles `print-landscape` class on `<html>`, calls `window.print()`, removes class after print (`onafterprint`).

### 4) Dependency
Add `html-to-image` (~10kb, no deps) for PNG export.

## Not touched
- AdminLayout, sidebar, other admin pages (their on-screen UI).
- Chart components themselves — they already use SVG (recharts), which prints crisply.
- Data, filters, auto-refresh logic.

## Files touched
- `src/pages/admin/Dashboard.tsx` (toolbar + print wrapper + print-only header)
- `src/index.css` (append `@media print` block)
- `src/lib/exportDashboard.ts` (new)
- `package.json` (add `html-to-image`)

## Notes
- "Select specific sections to print": kept simple — landscape toggle + existing date/chart filters already control what's in the printout. Per-section checkboxes can be added later if needed.
- Page numbers via `@page` margin boxes work in Chrome/Edge; Firefox ignores them — acceptable fallback.
