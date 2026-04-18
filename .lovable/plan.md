
## Plan: Course completion celebration popup

When a learner marks the **last chapter of the last lesson** complete, show a celebratory modal with the Somali graduation message (and an English fallback for EN locale).

### Detection logic — `src/pages/CourseDetail.tsx`
- After the existing `markChapterComplete` mutation succeeds, compute:
  - `totalChapters` = sum of chapters across all published lessons
  - `completedCount` = `completedChapterIds.size` (post-update)
- If `completedCount === totalChapters` AND `totalChapters > 0` AND popup hasn't been shown yet for this course → open dialog.
- Persist "shown" flag in `localStorage` under key `course-completed-{courseId}-{userId}` so it doesn't re-trigger on every revisit, but offer a "View again" path (re-opens if all complete and user clicks a small "Course completed ✓" badge in the header).

### UI — new component `src/components/course/CourseCompletionDialog.tsx`
- Uses shadcn `Dialog` (centered, max-w-md).
- Content:
  - 🎓 emoji header large
  - **Title**: `t('course.completionTitle')` → SO: "Farriinta Dhammaadka" / EN: "Course Complete"
  - **Body** (two paragraphs):
    - SO: "Hambalyo! Waxaad dhammeysay koorsada DoorashoKaab."
    - SO: "Hadda waxaad diyaar u tahay inaad si masuuliyad leh uga qayb qaadato hannaanka doorashooyinka dalka."
    - EN equivalents.
  - Confetti burst on open using `canvas-confetti` (lightweight, ~3KB) — fires once.
  - Two buttons: "Back to Courses" (→ `/learn`) and "Close".

### i18n — `src/i18n/translations/{en,so}.json`
Add keys under `course`:
- `completionTitle`
- `completionCongrats`
- `completionReady`
- `backToCourses`
- `close`
- `courseCompleted` (badge)

### Files
- **new**: `src/components/course/CourseCompletionDialog.tsx`
- **edit**: `src/pages/CourseDetail.tsx` — track total/completed, trigger dialog, render badge
- **edit**: `src/i18n/translations/en.json`, `so.json`
- **dep**: add `canvas-confetti` + `@types/canvas-confetti`

No DB changes — completion is derived from existing `lesson_chapter_progress`.
