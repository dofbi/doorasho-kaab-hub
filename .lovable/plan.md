
Swap normal/hover text colors in dark mode for the inactive Overview/Lessons tab buttons in the CourseDetail hero.

### Current (inactive state)
- Normal: `text-primary-foreground/70`
- Hover: `text-primary-foreground` (full)

### Desired in dark mode (swap)
- Normal: `dark:text-primary-foreground` (full)
- Hover: `dark:hover:text-primary-foreground/70` (faded)

Light mode unchanged. Active tab styling unchanged.

### Change — `src/pages/CourseDetail.tsx` (lines 497 & 505)
Append `dark:text-primary-foreground dark:hover:text-primary-foreground/70` to the inactive-state class on both Overview and Lessons buttons.
