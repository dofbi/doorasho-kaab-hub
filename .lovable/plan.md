
## Plan: Sequential lesson unlock based on chapter completion

Replace (or complement) the date-based drip with a **prerequisite-based** unlock: a lesson stays locked until the user completes every chapter of all prior lessons in the course.

### Data model

New table `lesson_chapter_progress` (per-user completion tracking):
- `id` uuid pk
- `user_id` uuid (auth.uid())
- `chapter_id` uuid (references `lesson_chapters.id`)
- `lesson_id` uuid (denormalized for fast lookup)
- `course_id` uuid (denormalized)
- `completed_at` timestamptz default now()
- unique(`user_id`, `chapter_id`)

RLS:
- SELECT/INSERT/DELETE: `auth.uid() = user_id`
- Admins can view all

No schema change needed on `course_lessons` — keep existing `release_at` / `drip_days_after` as optional date overrides; sequential gating becomes the default when those are null.

### Locking logic (in `CourseDetail.tsx`)

A lesson is **unlocked** if ALL of these are true:
1. It's the first lesson (by `lesson_number`), OR every chapter of every prior published lesson has a row in `lesson_chapter_progress` for the current user.
2. Any `release_at` / `drip_days_after` date check still passes (existing logic preserved).

For unauthenticated visitors: only the first lesson is accessible (rest show "Sign in to continue" lock state).

### UI changes

**`src/pages/CourseDetail.tsx`**
- Fetch `lesson_chapter_progress` rows for current user + course on load.
- New `isLessonLocked(lesson)` returns `{ locked, reason: 'date' | 'prerequisite' | null, blockingLesson? }`.
- Lock card copy adapts: "Complete '{previous lesson title}' to unlock" for prerequisite lock.
- Each chapter gets a **"Mark as complete"** button (and checkmark when done). Clicking inserts a progress row, then refetches → next lesson auto-unlocks.
- Progress indicator on lesson sidebar: "3/5 chapters complete".
- Course-level progress bar in header: % of total chapters completed.

**`src/components/admin/LessonEditor.tsx`**
- Add a small note under the existing Drip section: "Lessons are also gated sequentially — learners must finish all chapters of prior lessons."
- (No new admin field required for v1; sequential is automatic by `lesson_number`.)

### i18n

Add keys to `src/i18n/translations/{en,so}.json`:
- `course.lessonLockedPrereq`, `course.completePrevious`, `course.markComplete`, `course.completed`, `course.chaptersComplete`, `course.signInToContinue`, `course.courseProgress`.

### Files to create / edit

- **migration**: create `lesson_chapter_progress` + RLS policies
- `src/pages/CourseDetail.tsx` — fetch progress, new lock logic, mark-complete buttons, progress bars
- `src/components/admin/LessonEditor.tsx` — add explanatory note
- `src/i18n/translations/en.json`, `src/i18n/translations/so.json` — new keys

### Out of scope (can follow up)

- Quiz-pass requirement (currently any chapter mark-complete counts; quiz gating can be added later)
- Auto-mark-complete on video watch %
- Admin override toggle "Allow skipping prerequisites"
