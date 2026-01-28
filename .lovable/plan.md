
# Enable Public Access to Incidents via Tracking Code

## Problem

Public (unauthenticated) users cannot look up incidents using their tracking code on the `/track` page. The search returns "No case found" even though the incident exists.

**Root Cause**: The `incidents_public` view was created with `security_invoker=on`, which means:
- Queries through the view use the **caller's** security context
- The underlying `incidents` table has RLS that blocks non-admin users
- Even though `anon` has `GRANT SELECT` on the view, the view query fails because `anon` can't read from the `incidents` table

**Evidence from network logs**:
- When authenticated as admin: Query returns full incident data
- When NOT authenticated: Query returns empty array `[]`

---

## Solution

Recreate the `incidents_public` view with `security_invoker=off` (SECURITY DEFINER behavior). This allows:
- The view to query `incidents` using the view owner's privileges (postgres)
- RLS on the base table is bypassed, but only the safe columns defined in the view are exposed
- Public users can look up incidents by tracking code without authentication

This is the correct pattern because:
1. The view explicitly excludes PII (reporter_name, reporter_email, reporter_phone, assigned_to, priority)
2. The view acts as a "window" into safe data, controlled by the view definition rather than RLS
3. This matches the documented memory requirement for public incident tracking

---

## Implementation

### Database Migration

Create a new migration to recreate the view:

```sql
-- Drop the existing view with security_invoker=on
DROP VIEW IF EXISTS public.incidents_public;

-- Recreate the view with security_invoker=off (SECURITY DEFINER behavior)
-- This allows public users to query through the view while RLS protects direct table access
CREATE VIEW public.incidents_public AS
SELECT 
  id,
  tracking_code,
  incident_type,
  title,
  description,
  location,
  region,
  latitude,
  longitude,
  incident_date,
  incident_time,
  status,
  resolution,
  evidence_files,
  is_anonymous,
  created_at,
  updated_at
  -- Explicitly EXCLUDES: reporter_name, reporter_email, reporter_phone, assigned_to, priority
FROM public.incidents;

-- Re-grant SELECT on the view to authenticated and anon users
GRANT SELECT ON public.incidents_public TO anon, authenticated;
```

---

## Security Analysis

| Aspect | Before | After |
|--------|--------|-------|
| Direct `incidents` table access | Blocked by RLS | Still blocked by RLS |
| PII fields (name, email, phone) | Hidden by view | Still hidden by view |
| View access for public users | Fails (returns empty) | Works (returns non-PII data) |
| Admin access | Full access via base table | Unchanged |

**Why this is secure**:
1. The view definition itself controls what data is exposed (not RLS)
2. Sensitive fields (reporter PII, assigned_to, priority) are never selected
3. Direct access to `incidents` table remains blocked by RLS
4. This pattern is documented in Supabase as the correct way to expose partial data publicly

---

## Files to Modify

| Type | Location | Change |
|------|----------|--------|
| Database Migration | `supabase/migrations/` | Recreate view without `security_invoker=on` |

**No frontend code changes required** - the `Track.tsx` page already queries `incidents_public` correctly.

---

## Testing Steps

After the migration is applied:
1. Open the `/track` page in an incognito/private window (not logged in)
2. Enter a valid tracking code (e.g., `DK-WTS8-Q2TN`)
3. Verify the incident details are displayed
4. Confirm PII fields (reporter name, email, phone) are NOT shown
