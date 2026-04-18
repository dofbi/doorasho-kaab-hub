
Change all dropdown-style menu item hover/focus colors from `accent` to `secondary` across the shadcn UI primitives, so every dropdown (Select, DropdownMenu, ContextMenu, Menubar, NavigationMenu) uses the secondary color on hover/focus consistently.

## Change
Replace `focus:bg-accent focus:text-accent-foreground` (and `data-[state=open]:bg-accent...`, `hover:bg-accent...`, `data-[active]:bg-accent/50`) with the `secondary` equivalents in:

- `src/components/ui/select.tsx` — SelectItem
- `src/components/ui/dropdown-menu.tsx` — SubTrigger, Item, CheckboxItem, RadioItem
- `src/components/ui/context-menu.tsx` — SubTrigger, Item, CheckboxItem, RadioItem
- `src/components/ui/menubar.tsx` — Trigger, SubTrigger, Item, CheckboxItem, RadioItem
- `src/components/ui/navigation-menu.tsx` — navigationMenuTriggerStyle

Mapping applied:
- `focus:bg-accent` → `focus:bg-secondary`
- `focus:text-accent-foreground` → `focus:text-secondary-foreground`
- `hover:bg-accent` → `hover:bg-secondary`
- `hover:text-accent-foreground` → `hover:text-secondary-foreground`
- `data-[state=open]:bg-accent` → `data-[state=open]:bg-secondary`
- `data-[state=open]:text-accent-foreground` → `data-[state=open]:text-secondary-foreground`
- `data-[active]:bg-accent/50` → `data-[active]:bg-secondary/50`

The existing inline override already used in `LanguageSwitcher.tsx` (`hover:bg-secondary ...`) becomes redundant but stays harmless.

## Out of scope
- Command palette (`command.tsx`), Sidebar menu items, Calendar, Toggle/Buttons — these are not dropdowns.
- Changing the `--secondary` token value itself in `index.css`.

## Files touched
5 files in `src/components/ui/` (select, dropdown-menu, context-menu, menubar, navigation-menu).
