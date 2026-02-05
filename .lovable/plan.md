

# Define Supervision Role Permissions: View Incidents Only

## Overview

Configure the **supervision** role to have **read-only access to all incidents**. Supervision users will be able to view all incidents (not just assigned ones) but cannot edit any incident details, change statuses, add notes, or perform any write operations.

---

## Current State

The supervision role infrastructure is already in place:
- Database enum includes 'supervision'
- `is_supervision()` function exists
- `is_admin_user()` includes supervision for admin panel access
- Frontend has `isSupervision` flag in AuthContext
- Routes allow supervision to access `/admin/incidents` and `/admin/settings`

**However**, the current code does not properly handle supervision permissions:
- Supervision is not included in the incident SELECT RLS policy (can't see all incidents)
- Frontend `canEdit` does not exclude supervision (would allow editing if RLS permitted)

---

## Changes Required

### 1. Database: Update Incident RLS Policy

Add supervision to the SELECT policy so they can view **all incidents** (like admins and moderators):

**Current Policy:**
```sql
is_admin(auth.uid()) OR is_moderator(auth.uid()) OR 
(is_viewer(auth.uid()) AND (assigned_to = auth.uid()))
```

**New Policy:**
```sql
is_admin(auth.uid()) OR is_moderator(auth.uid()) OR 
is_supervision(auth.uid()) OR
(is_viewer(auth.uid()) AND (assigned_to = auth.uid()))
```

This allows supervision users to see all incidents without the assignment restriction.

### 2. Frontend: Update IncidentDetail.tsx

**Update canEdit logic (line 1096):**

```typescript
// Current:
const canEdit = isAdmin || isModerator;

// New - explicitly exclude supervision:
const canEdit = isAdmin || isModerator;
// (No change needed - supervision is already excluded since it's not admin or moderator)
```

**Import isSupervision from useAuth (line 111):**

```typescript
// Current:
const { user, isAdmin, isModerator, isViewer } = useAuth();

// New:
const { user, isAdmin, isModerator, isViewer, isSupervision } = useAuth();
```

This is useful for any supervision-specific UI messages.

### 3. Frontend: Update Incidents.tsx (Optional Enhancement)

**Update the page to show view-only indicator for supervision users:**

```typescript
const { user, isAdmin, isViewer, isSupervision } = useAuth();
const canDelete = isAdmin; // Only admins can delete
const isViewOnly = isSupervision; // Supervision has view-only access
```

Hide bulk delete checkbox column and export functionality as needed for supervision (or keep export since it's read-only).

---

## Access Control Summary

| Action | Viewer | Supervision | Moderator | Admin |
|--------|--------|-------------|-----------|-------|
| View incidents (assigned only) | Yes | | | |
| View all incidents | | Yes | Yes | Yes |
| Edit incident details | | | Yes | Yes |
| Change status directly | | | Yes | Yes |
| Request status change | Yes | | | |
| Approve/reject status requests | | | Yes | Yes |
| Add notes | | | Yes | Yes |
| Assign incidents | | | Yes | Yes |
| Delete incidents | | | | Yes |
| Export PDF | Yes | Yes | Yes | Yes |
| Export CSV | Yes | Yes | Yes | Yes |

---

## Files to Modify

| File | Change Type |
|------|-------------|
| Database Migration | Update incidents SELECT RLS policy to include supervision |
| `src/pages/admin/IncidentDetail.tsx` | Import `isSupervision` from useAuth (for future use) |
| `src/pages/admin/Incidents.tsx` | Import `isSupervision` (optional, for view-only indicator) |

---

## Security Enforcement

| Layer | Control |
|-------|---------|
| **Database RLS (SELECT)** | Supervision can SELECT all incidents |
| **Database RLS (UPDATE)** | No policy allows supervision to UPDATE |
| **Database RLS (DELETE)** | No policy allows supervision to DELETE |
| **Database RLS (INSERT)** | Public submission only; supervision cannot INSERT via admin |
| **Frontend** | `canEdit = isAdmin OR isModerator` excludes supervision |
| **Edge Functions** | Role validation on server-side for any mutations |

The existing UPDATE and DELETE RLS policies already prevent supervision from making changes - no modifications needed there.

---

## Implementation Notes

1. The RLS policies provide the security guarantee - supervision literally cannot update incidents at the database level
2. The frontend `canEdit` check already excludes supervision since it only includes admin and moderator
3. The main change is adding supervision to the SELECT policy so they can view all incidents
4. Supervision users will see all incident details but all edit buttons, status change controls, and note forms will be hidden (since `canEdit` is false for them)

