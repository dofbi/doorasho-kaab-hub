
The user wants: when an incident is assigned to a moderator or viewer (via the `assigned_to` field), that user should receive both an email and an in-app notification.

## Current state
- Incidents have an `assigned_to` column (uuid → user).
- `admin_notifications` table already supports any `user_id`.
- There's a `notify-admin-new-incident` edge function for new-incident emails, but no equivalent for assignments.
- No DB trigger exists for assignment changes.

## Plan

### 1. Create new edge function: `supabase/functions/notify-incident-assigned/index.ts`
- Accepts: `incidentId`, `trackingCode`, `incidentTitle`, `incidentType`, `location`, `priority`, `assignedToUserId`, `assignedByName` (optional).
- Looks up assignee email + name from `profiles`.
- Sends an email via Resend ("You've been assigned a new incident") with the tracking code, type, location, priority, and a link to `/admin/incidents/{id}`.
- Inserts a row into `admin_notifications` with `type: 'incident_assigned'`, `user_id: assignedToUserId`.
- Mirror the existing function's structure: rate limiting via `_shared/security.ts`, CORS, escapeHtml, fallback to in-app if email fails.

### 2. Create DB trigger to auto-call the function on assignment
**Migration:**
- Function `public.notify_user_on_incident_assignment()` — fires on UPDATE of `incidents` when `NEW.assigned_to IS DISTINCT FROM OLD.assigned_to AND NEW.assigned_to IS NOT NULL`. Uses `net.http_post` to call the new edge function (same pattern as `notify_admin_on_new_incident`). Wrapped in `EXCEPTION WHEN OTHERS` so a failure never blocks the assignment.
- Trigger `trg_notify_user_on_incident_assignment` AFTER UPDATE on `public.incidents`.
- Also handle INSERT case (incident created already-assigned): same trigger function, fires on INSERT when `NEW.assigned_to IS NOT NULL`.

### 3. No frontend changes
- The bell already reads `admin_notifications` per-user, so the new row appears automatically for the assigned user.
- Email subject: "Incident Assigned to You: {trackingCode}".

### 4. Email sender
- Use the same sender used by the existing function: `Doorasho Kaab <support@support.doorashokaab.org>` via the existing `RESEND_API_KEY` secret. No new secrets needed.

**Files touched:**
- New: `supabase/functions/notify-incident-assigned/index.ts`
- Migration: trigger + function on `incidents`

No `supabase/config.toml` changes needed (default `verify_jwt = false` is fine since the trigger calls it with the anon key, same as existing pattern).
