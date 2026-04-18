
The user wants moderators (in addition to admins) to receive notifications when a new incident is submitted.

Currently `supabase/functions/notify-admin-new-incident/index.ts` only queries `user_roles` for `role = 'admin'`. I need to expand that to include moderators too.

## Plan

**File:** `supabase/functions/notify-admin-new-incident/index.ts`

**Change:** Update the role query to include both admins and moderators.

1. Replace `.eq("role", "admin")` with `.in("role", ["admin", "moderator"])` when fetching `user_roles`.
2. Rename internal variables for clarity (`adminRoles` → `recipientRoles`, `adminUserIds` → `recipientUserIds`, `adminEmails` → `recipientEmails`, `adminProfiles` → `recipientProfiles`) so logs and behavior stay accurate.
3. Update log messages to say "recipients" instead of "admins" (e.g., "No recipients to notify", "Email sent to N recipient(s)").
4. Keep both email + in-app notifications working — the existing `admin_notifications` table already accepts any `user_id`, so moderators will see them in the bell dropdown automatically (no schema change needed).
5. Email subject and template content remain unchanged (still labeled "New Incident Report" — appropriate for both roles).

**No other changes needed:**
- The DB trigger `notify_admin_on_new_incident` already calls this function on every new incident insert.
- `admin_notifications` RLS already lets each user view their own notifications, so moderators will see them in `NotificationBell`.
- No frontend changes required.
