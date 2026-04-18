
## Plan: Header dropdown hover → secondary color

### Context
The public site header (`src/components/layout/Header.tsx`) uses dropdown menus for nav items with children (e.g. resource categories, language switcher). Items currently hover to the default `accent` token (from `DropdownMenuItem` / `NavigationMenuLink` defaults in shadcn).

User wants those hover states to use the **secondary** theme color instead.

### Change

**1. `src/components/layout/Header.tsx`**
- For each dropdown item / link rendered inside the header's dropdown menus, add `hover:bg-secondary hover:text-secondary-foreground focus:bg-secondary focus:text-secondary-foreground` to override the default `accent` hover.
- Apply to the language switcher dropdown items as well if rendered inside the header.

**2. `src/components/layout/LanguageSwitcher.tsx`** (if it uses DropdownMenuItem)
- Same hover override on its items so behavior is consistent in the header.

### Scope
- Only the **header** dropdowns. Other dropdowns across the app (admin menus, table actions, etc.) stay on the default accent hover.
- No changes to base shadcn primitives (`dropdown-menu.tsx`, `navigation-menu.tsx`).
