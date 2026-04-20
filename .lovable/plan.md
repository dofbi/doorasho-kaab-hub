
## Goal
Block second submissions of the Ambassador Application form using email + phone uniqueness, plus a device flag.

## Investigation summary
- Table: `ambassador_applications` has `email` and `phone` columns, no unique constraints today.
- RLS: `Anyone can submit ambassador applications` (INSERT true). Public users **cannot SELECT** rows (only admins + accepted ambassadors view). So a client-side "check before insert" SELECT will return 0 rows for anonymous users — we cannot pre-check from the browser.
- Form: `src/components/ambassadors/AmbassadorApplicationForm.tsx` already inserts via `supabase.from("ambassador_applications").insert(...)`.
- Existing localStorage key: `ambassador_application_draft_v1` (draft autosave).

## Approach
Rely on **DB-level uniqueness as the source of truth** (works around RLS SELECT block) + **localStorage flag** for instant UX. No new edge function needed. No rate-limiting backend (per project rule).

### 1. Database migration
- Normalize existing data: `UPDATE ambassador_applications SET email = lower(trim(email)), phone = regexp_replace(phone, '\s+', '', 'g')`.
- De-duplicate any existing duplicates (keep earliest by `created_at`, delete the rest) so the unique index can be created.
- Add **case-insensitive unique index on email**: `CREATE UNIQUE INDEX ambassador_applications_email_unique ON ambassador_applications (lower(email));`
- Add **unique index on normalized phone**: `CREATE UNIQUE INDEX ambassador_applications_phone_unique ON ambassador_applications (regexp_replace(phone, '\s+', '', 'g'));`
- Add `is_duplicate_attempt boolean default false` column to `activity_logs`? → Not needed; we'll log duplicate attempts into existing `activity_logs` with `action = 'ambassador_duplicate_attempt'` and `details = { email, phone, reason }`. RLS already allows admin INSERT only — but anonymous can't insert into `activity_logs`. **Alternative**: create a new public-insertable `ambassador_duplicate_attempts` table (anon INSERT, admin SELECT) so anon attempts are recorded. Use this.

New table:
```sql
create table ambassador_duplicate_attempts (
  id uuid primary key default gen_random_uuid(),
  email text, phone text, full_name text,
  attempted_at timestamptz default now(),
  user_agent text, reason text
);
-- RLS: anon INSERT true, admin SELECT only
```

### 2. Form changes — `AmbassadorApplicationForm.tsx`
- **Pre-submit localStorage check**: key `ambassador_application_submitted_v1` stores `{ email, phone, submittedAt }`. If present, show toast warning "You've already submitted from this device" + block immediately (no DB call).
- **Normalize** email (`lower().trim()`) and phone (strip whitespace) before insert.
- **On insert**: if Postgres returns `code === '23505'` (unique violation):
  - Log attempt to `ambassador_duplicate_attempts` (anon-insertable).
  - Show toast: *"You have already submitted an application. Duplicate submissions are not allowed."*
  - Do NOT clear the form; do NOT refresh.
- **On success**: write `ambassador_application_submitted_v1` to localStorage, clear the draft key as today.

### 3. Admin side — `src/pages/admin/AmbassadorApplications.tsx`
- Add a small **"Duplicate attempts"** badge/section at top showing count from `ambassador_duplicate_attempts` (last 30 days).
- Click → opens a dialog listing recent attempts (email, phone, attempted_at, user_agent). Read-only review.

## Files touched
- New migration: unique indexes + dedup + new `ambassador_duplicate_attempts` table with RLS.
- `src/components/ambassadors/AmbassadorApplicationForm.tsx` — normalization, localStorage flag check, 23505 handling, log attempt.
- `src/pages/admin/AmbassadorApplications.tsx` — duplicate attempts panel.

## Not touched
- Admin form editor, schema validation, wizard logic, page breaks, photo upload.
- No backend rate limiting (project policy).
- UI styling stays identical (dark theme, toast via existing `toast`/`useToast`).

## Edge cases handled
- Existing duplicate rows in DB → migration de-duplicates before adding the index (keeps the earliest).
- Whitespace / case variants of email + phone → normalized via expression indexes.
- User clears localStorage → DB unique index still blocks.
- Admin needs to allow a re-submission → can manually delete the row from the existing admin table view.
