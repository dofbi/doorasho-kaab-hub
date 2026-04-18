
## Plan: Allow course progress without sign-in

Currently `markChapterComplete` requires `auth.uid()` (RLS on `lesson_chapter_progress`), and unauthenticated users see a "Sign in to continue" lock on lesson 2+. The user wants the full course experience — including chapter completion, sequential unlocking, and the celebration popup — to work without login.

### Approach: client-side progress (localStorage)

No DB writes for anonymous users. Store completed chapter IDs in `localStorage` keyed by course; merge with DB rows when a user IS signed in (so admins/logged-in learners still get cross-device sync).

### Changes — `src/pages/CourseDetail.tsx`

1. **Progress source**:
   - Build `completedChapterIds` from a union of:
     - DB rows (`lesson_chapter_progress`) when `user` exists
     - `localStorage` key `course-progress-{courseId}` (array of chapter UUIDs) — always
2. **`markChapterComplete`**:
   - Always update localStorage immediately (optimistic).
   - If `user` exists, also insert into `lesson_chapter_progress` (existing path).
   - If no user, skip the DB call — no toast error, no redirect.
3. **`unmarkChapterComplete`** (if present): mirror the same dual-path.
4. **Lock logic** (`isLessonLocked`):
   - Remove the "no user → locked" branch. Sequential gating now works purely off `completedChapterIds` (which includes localStorage).
   - Keep date-based drip and `allow_skip_prerequisites` checks unchanged.
5. **Completion popup**:
   - Trigger key changes from `course-completed-{courseId}-{userId}` to `course-completed-{courseId}-{userId ?? 'guest'}` so anonymous users see it once per browser.

### Remove sign-in prompts
- Drop the `course.signInToContinue` lock-card variant; fall back to the prerequisite message for anonymous users (since they can now complete chapters freely).
- Keep `course.signInToContinue` translation key in place (harmless) but stop rendering it.

### Files to edit
- `src/pages/CourseDetail.tsx` — progress source merge, mark/unmark dual-path, lock logic, popup key

### Out of scope
- Migrating localStorage progress into DB on later sign-in (can be a follow-up)
- Server-side certificate generation (requires auth)
