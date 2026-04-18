
Quick fix: in `src/pages/CourseDetail.tsx`, the course hero likely uses default text colors that go dark in dark mode. I'll force white text within the hero block.

### Change
- In `src/pages/CourseDetail.tsx`, locate the hero/header section (course title, description, meta chips above the lesson list) and add `text-white` (and `dark:text-white` where Tailwind classes like `text-foreground` / `text-muted-foreground` override it).
- Specifically:
  - Wrap container: ensure `text-white` on the hero root
  - Title: `text-white`
  - Description / meta text: replace `text-muted-foreground` with `text-white/80` inside the hero only
  - Badges/chips inside hero: keep as-is (they have their own bg)

### Files
- `src/pages/CourseDetail.tsx` — adjust hero text classes only (no other pages affected)

No DB, i18n, or component changes needed.
