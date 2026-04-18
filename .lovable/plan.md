
Swap the hero category Badge's normal and hover background colors in dark mode only. Light mode unchanged.

### Change — `src/pages/CourseDetail.tsx`
On the hero category Badge ("Electoral Process"), append:
- `dark:bg-primary/80` — normal state in dark mode uses the faded color (was hover)
- `dark:hover:bg-primary` — hover state in dark mode uses the full color (was normal)

Scope: only the single hero badge on the Course Detail page. No other badges affected.
