
The user wants the hover color on the language dropdown items to use the `secondary` theme color instead of the default `accent` color from the dropdown-menu primitive.

Looking at `src/components/layout/LanguageSwitcher.tsx` line 60-72, the `DropdownMenuItem` inherits the default focus/hover styling `focus:bg-accent focus:text-accent-foreground` from `src/components/ui/dropdown-menu.tsx`.

I'll override this on the LanguageSwitcher item itself (not the base primitive, to avoid affecting other dropdowns) by adding `focus:bg-secondary focus:text-secondary-foreground` to the className.

### Change

**File: `src/components/layout/LanguageSwitcher.tsx`**

Update the `DropdownMenuItem` className to override the default accent hover with secondary:

```tsx
className={cn(
  "cursor-pointer focus:bg-secondary focus:text-secondary-foreground",
  language === lang.code && "bg-primary text-primary-foreground"
)}
```

This makes hovering (and keyboard focus) on a language item show the `secondary` background color, while the currently-selected item keeps its `primary` styling.
