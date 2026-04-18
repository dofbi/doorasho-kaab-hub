
The user selected a Badge ("Electoral Process") in the course hero. In dark mode the badge's hover state inverts uncomfortably. They want the hover color to match the normal (non-hover) color in dark mode — i.e. no color change on hover in dark mode.

### Investigation
The badge in the hero uses the default `Badge` variant: `bg-primary text-primary-foreground hover:bg-primary/80`. In dark mode, `--primary` becomes the teal accent, and the 80% opacity hover makes it look washed out / "reversed".

### Change
In `src/pages/CourseDetail.tsx`, locate the category Badge in the hero and override the hover class so it stays the same color in dark mode:

- Add `dark:hover:bg-primary` (and for safety `dark:hover:text-primary-foreground`) to the Badge's className.

Scope: only the hero badge on CourseDetail (the selected element). Other badges across the app are unaffected.

### Files
- `src/pages/CourseDetail.tsx` — append `dark:hover:bg-primary` to the hero category Badge className.
