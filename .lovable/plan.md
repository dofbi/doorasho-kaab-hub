
# Moderator Incident Assignment to Their Team Members

## Overview

Enable moderators to assign incidents to team members (viewers) they have created, while admins retain ability to assign to all team members.

---

## Current Behavior

- Assignment dropdown shows only users with **admin** or **moderator** roles
- Moderators cannot assign incidents to anyone (their created viewers aren't in the list)
- Viewers are never shown as assignable options

---

## Required Changes

### 1. Update Team Members Query in IncidentDetail.tsx

Modify the team members fetch logic to be role-aware:

| Current User | Assignable To |
|--------------|---------------|
| Admin | All admins, moderators, and all viewers |
| Moderator | Only viewers they created (via `created_by` field) |

**Implementation Approach:**

For **Admins**:
- Fetch all users from `user_roles` table (admin, moderator, viewer)
- Join with profiles to get names/emails

For **Moderators**:
- Fetch viewers where `created_by = current user id`
- The RLS policies already enforce this restriction

### 2. Code Changes in IncidentDetail.tsx

**Lines 167-186** - Update the team members fetch:

```typescript
// Fetch team members based on user role
if (isAdmin) {
  // Admins can assign to anyone
  const { data: rolesData } = await supabase
    .from("user_roles")
    .select("user_id, role");
  
  if (rolesData) {
    const userIds = rolesData.map((r) => r.user_id);
    const { data: profilesData } = await supabase
      .from("profiles")
      .select("id, email, full_name")
      .in("id", userIds);
    
    const members = rolesData.map((role) => ({
      user_id: role.user_id,
      role: role.role,
      profile: profilesData?.find((p) => p.id === role.user_id) || null,
    }));
    setTeamMembers(members);
  }
} else if (isModerator && user) {
  // Moderators can only assign to viewers they created
  const { data: rolesData } = await supabase
    .from("user_roles")
    .select("user_id, role")
    .eq("role", "viewer")
    .eq("created_by", user.id);
  
  if (rolesData) {
    const userIds = rolesData.map((r) => r.user_id);
    const { data: profilesData } = await supabase
      .from("profiles")
      .select("id, email, full_name")
      .in("id", userIds);
    
    const members = rolesData.map((role) => ({
      user_id: role.user_id,
      role: role.role,
      profile: profilesData?.find((p) => p.id === role.user_id) || null,
    }));
    setTeamMembers(members);
  }
}
```

### 3. Update Assignment Card UI

Show assignment card only for admins and moderators (already works via `canEdit`), but add a helpful message when moderators have no team members:

```typescript
{canEdit && teamMembers.length === 0 && isModerator && (
  <p className="text-xs text-muted-foreground">
    You haven't created any team members yet. 
    Add viewers from the Team page to assign incidents.
  </p>
)}
```

### 4. Add Dependencies to useEffect

Ensure the team members query re-runs when user role is loaded:

```typescript
useEffect(() => {
  // ... existing fetch logic
}, [id, navigate, toast, isAdmin, isModerator, user]);
```

---

## Files to Modify

1. `src/pages/admin/IncidentDetail.tsx`
   - Update team members fetch logic (lines 167-186)
   - Add role dependencies to useEffect
   - Add empty state message for moderators

---

## Access Control Summary

| Action | Viewer | Moderator | Admin |
|--------|--------|-----------|-------|
| View assignment | | ✓ (their viewers) | ✓ (all users) |
| Assign incident | | ✓ (to their viewers) | ✓ (to anyone) |
| Unassign incident | | ✓ | ✓ |

---

## Security Notes

- RLS policies on `user_roles` table already restrict moderators to see only roles they created
- No database changes needed - existing RLS policies will enforce this restriction
- The frontend changes align with existing backend security
