

# Enable Public Users to Submit Incidents

## Problem

Public (unauthenticated) users currently cannot submit incidents through the `/report` page. The submission fails with an RLS policy violation.

**Root Cause**: The INSERT operation itself is allowed (via the "Anyone can submit incidents" policy), but the frontend code uses `.select("id")` after insert to retrieve the inserted row's ID. PostgreSQL's RLS blocks this SELECT operation because there's no policy allowing anonymous users to read from the `incidents` table.

```typescript
// Report.tsx line 210-231
const { data: incident, error } = await supabase
  .from("incidents")
  .insert({ ... })
  .select("id")  // <-- This SELECT fails due to RLS!
  .single();
```

**Evidence from logs**:
- Error: "new row violates row-level security policy for table 'incidents'"
- The query shows `RETURNING "public"."incidents"."id"` which requires SELECT privileges

---

## Solution

We have two options:

### Option A: Add a SELECT policy for submitted rows (Recommended)
Allow users to read back rows they just inserted based on tracking code. This is cleaner as it keeps the pattern of returning data from inserts.

### Option B: Modify frontend to not require SELECT after INSERT
Remove the `.select("id")` call and rely on local tracking code generation. This works but loses the ability to verify the insert succeeded on the server.

**Recommendation**: Option A provides better data integrity and allows the existing code pattern to work.

---

## Implementation

### Database Migration

Create an RLS policy that allows anonymous users to SELECT their own submission immediately after inserting. Since we can't identify the user (they're anonymous), we'll allow SELECT for any row by the anon role, but this is safe because:
1. Public users should use the `incidents_public` view (which excludes PII)
2. The frontend only needs the `id` field after insert
3. We can restrict the policy to only allow selecting specific columns

Actually, the cleanest solution is to allow the `RETURNING` clause to work by adding a policy that permits reading the row during the same transaction. However, since PostgreSQL evaluates RLS on the resulting rows, we need a different approach.

**Best approach**: Allow public users to SELECT incidents they just created by using a narrow window. Since we generate tracking codes client-side, we can't use that for RLS. The safest option is:

Add a permissive SELECT policy for anonymous users that allows reading only the `id` column of rows with status 'submitted' that were created very recently (within the last few seconds). But this is complex.

**Simplest secure approach**: Remove `.select()` from the frontend insert and handle it differently.

```sql
-- No database migration needed - we'll modify the frontend instead
```

### Frontend Changes

Modify `Report.tsx` to not require a SELECT after INSERT:

1. Generate the incident ID client-side using `crypto.randomUUID()` or remove the need for the ID entirely
2. Use the tracking code (which is already generated client-side) as the primary reference
3. For saving form responses, we need the incident ID - we can pass it from the client

**Updated approach**:

```typescript
// Before
const { data: incident, error } = await supabase
  .from("incidents")
  .insert({ ... })
  .select("id")
  .single();

// After - generate ID client-side
const incidentId = crypto.randomUUID();
const { error } = await supabase
  .from("incidents")
  .insert({ 
    id: incidentId,  // Pass client-generated ID
    ... 
  });
```

This works because:
1. The `incidents` table uses `uuid` for `id` with a default of `gen_random_uuid()`
2. Passing an explicit `id` will use that instead of generating one
3. The INSERT policy allows anyone to insert
4. No SELECT is needed after insert

---

## Security Considerations

| Aspect | Impact |
|--------|--------|
| INSERT to incidents | Already allowed via existing policy |
| Evidence file uploads | Already allowed via existing storage policy |
| Form responses INSERT | Already allowed via existing policy |
| No PII exposure | Maintained - public view excludes sensitive fields |
| No SELECT on base table | Maintained - frontend uses `incidents_public` for lookups |

---

## Files to Modify

| File | Change |
|------|--------|
| `src/pages/Report.tsx` | Generate client-side UUID, remove `.select()` from insert |

---

## Testing Steps

1. Open `/report` in an incognito/private window (not logged in)
2. Fill out the incident form with test data
3. Submit the form
4. Verify success message with tracking code is displayed
5. Navigate to `/track` and enter the tracking code
6. Verify the incident details are displayed

