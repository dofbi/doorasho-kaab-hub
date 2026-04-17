
## Plan: Add Submenu/Dropdown Support to Header Navigation

### Goal
Allow admins to nest navigation links under a parent link, so a top-level header item (e.g. "Resources") can open a dropdown of child links (e.g. "Articles", "Documents", "Videos").

---

### 1. Data model

Extend `NavLink` in `src/hooks/useSiteSettings.ts` with an optional `children` array:

```ts
export interface NavLink {
  key: string;
  label: string;
  label_so: string;
  href: string;
  visible: boolean;
  sort_order: number;
  children?: NavLink[]; // NEW — optional nested links
}
```

A link with a non-empty `children` array becomes a dropdown trigger. Its own `href` is optional (clicking the parent just opens the menu).

---

### 2. Admin editor (`SiteSettings.tsx` → header navigation section)

In the existing drag-and-drop nav links manager:
- Add an "Add submenu item" button on each nav link row that appends a child link.
- Render children indented beneath the parent with the same edit fields (label, label_so, href, visible) and a remove button.
- Children are also reorderable (simple up/down buttons — full nested DnD is overkill).
- Persist via the existing `useUpdateSiteSetting` mutation (no DB schema change needed since `nav_links` is `jsonb`).

---

### 3. Desktop header rendering (`Header.tsx`)

Replace the flat `navLinks.map` for desktop with conditional rendering:

- **No children** → existing `<Link>` button.
- **Has children** → render a `DropdownMenu` whose trigger looks identical to a nav link (with a small `ChevronDown` icon). Menu content lists child links as `DropdownMenuItem` wrapping `<Link>`.

The trigger highlights as active when the current path matches the parent OR any child.

---

### 4. Mobile sheet rendering (`Header.tsx`)

In the mobile sidebar sheet, render parent links with children as a `Collapsible` (shadcn) section: tapping the parent expands to show indented child links underneath. Active-route highlighting works the same way.

---

### 5. Defaults

Update `defaultNavLinks` fallback to include `children: []` where appropriate (no behavior change unless admin adds children).

---

### Files to edit
- `src/hooks/useSiteSettings.ts` — add `children?: NavLink[]` to `NavLink`
- `src/pages/admin/SiteSettings.tsx` (or whichever component manages nav links — likely a sortable component referenced from there) — add submenu management UI
- `src/components/layout/Header.tsx` — render dropdown on desktop, collapsible on mobile

### Out of scope
- Multi-level nesting (only one level of children supported)
- Reordering children via drag-and-drop (use up/down arrows instead)
