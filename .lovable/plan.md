

## Goal
1. Fix the cluttered/overlapping label text on the Status Distribution donut chart.
2. Make the admin sidebar collapsible on desktop (currently always visible at `lg:` breakpoint).

## 1) Chart labels — `src/components/admin/charts/StatusChart.tsx`

Problem: outside labels render every slice (even 0%) and overlap near the bottom ("Verified 0% / Assigned 0% / Investigating 0%" stack on top of each other), plus the Legend at bottom duplicates the info.

Fix:
- **Hide labels for zero-value slices**: change the `label` prop to return `null` when `percent === 0` (or `value === 0`).
- **Move labels inside slices** for non-zero values so they never collide with the legend. Use `label={(props) => percent > 0.05 ? <inside text> : null}` — slices under 5% just rely on the legend.
- Implementation: replace the inline `label` with a custom render function that returns a `<text>` placed at the slice midpoint (`midAngle`, radius between inner+outer) when `percent >= 0.05`, otherwise returns `null`.
- Keep the bottom `<Legend />` as the source of truth for tiny/zero slices.
- Add a small bottom margin to `PieChart` (`margin={{ top: 8, right: 8, bottom: 8, left: 8 }}`) so the donut doesn't crowd the legend.

Result: clean donut with in-slice "Submitted 77%" / "Resolved 23%" labels, no stacked 0% texts, legend handles the rest.

## 2) Hide-able desktop sidebar — `src/components/admin/AdminLayout.tsx`

Currently `lg:translate-x-0` always shows the sidebar on desktop and `lg:pl-0` main content. Add a desktop collapse toggle:

- Add new state `desktopSidebarOpen` (default `true`, persisted to `localStorage` key `admin-sidebar-open`).
- Sidebar `<aside>` className: switch the `lg:translate-x-0` to be conditional on `desktopSidebarOpen`. When closed → `lg:-translate-x-full` and `lg:w-0` (or keep w-64 but slide off — simpler: slide off + remove from layout flow). Use `lg:sticky` only when open; when closed it's `fixed` so main content reclaims width.
- Easiest: keep `aside` as `fixed lg:sticky`. When `desktopSidebarOpen` is false, apply `lg:hidden` (removes from flex flow, main goes full-width).
- Add a **toggle button** in the desktop header (left side, before the right-aligned actions). Use `Menu` / `PanelLeftClose` icon. Clicking flips `desktopSidebarOpen`. Change desktop `<header>` from `justify-end` to `justify-between` and put the toggle on the left.
- Persist preference: `useEffect` to read/write `localStorage`.
- Mark the toggle with `no-print` so it doesn't appear in print exports.

## Not touched
- Mobile sidebar behavior (already toggleable via hamburger).
- Other charts, dashboard logic, print/export wiring.
- Sidebar contents/nav items.

## Files touched
- `src/components/admin/charts/StatusChart.tsx` (label render only)
- `src/components/admin/AdminLayout.tsx` (desktop toggle state + button + conditional class)

