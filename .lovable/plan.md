

# Fix Admin Notification Query

## Issue Found

The edge function `notify-admin-new-incident` is failing with error:
```
Could not find a relationship between 'user_roles' and 'profiles' in the schema cache
```

The current query tries to join `user_roles` with `profiles` using `!inner`, but there's no foreign key relationship between these tables.

---

## Root Cause

- `user_roles.user_id` references `auth.users.id` (not `profiles.id`)
- `profiles.id` also references `auth.users.id`
- PostgREST can't find a direct relationship to use for the join

---

## Solution

Change the query approach from a joined query to separate queries:

### Current (Broken)
```typescript
const { data: adminUsers } = await supabaseAdmin
  .from("user_roles")
  .select(`user_id, profiles!inner(email, full_name)`)
  .eq("role", "admin");
```

### Fixed
```typescript
// Step 1: Get admin user IDs
const { data: adminRoles } = await supabaseAdmin
  .from("user_roles")
  .select("user_id")
  .eq("role", "admin");

if (!adminRoles || adminRoles.length === 0) {
  return createSuccessResponse({ success: true, message: "No admins to notify" }, req);
}

const adminUserIds = adminRoles.map(r => r.user_id);

// Step 2: Get emails from profiles
const { data: adminProfiles } = await supabaseAdmin
  .from("profiles")
  .select("email, full_name")
  .in("id", adminUserIds);

const adminEmails = adminProfiles
  ?.map(p => p.email)
  .filter((email): email is string => !!email) || [];
```

---

## File to Modify

| File | Changes |
|------|---------|
| `supabase/functions/notify-admin-new-incident/index.ts` | Replace joined query with two separate queries |

---

## After Fix

Once fixed, admin emails will receive notifications with:
- Tracking code
- Incident type and title
- Location details (region, city, district)
- **Priority badge** (with color: High = red)
- **Incident date/time** (2/3/2026 at 2:30 PM)
- Direct link to admin dashboard

