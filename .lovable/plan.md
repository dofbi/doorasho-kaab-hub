
# Enhanced Team Management Features

## Overview

Implement the following team management enhancements:

1. **Moderators can add team members** (only viewers, not admins or other moderators)
2. **Admins can change team member passwords** directly
3. **Admins can send password reset links** to team members
4. **Admins can activate/deactivate users** (toggle user status)

---

## Database Changes

### 1. Add `is_active` Column to `profiles` Table

Add a boolean column to track whether a user account is active or deactivated.

```sql
ALTER TABLE profiles 
ADD COLUMN is_active boolean DEFAULT true;
```

---

## Edge Function Changes

### 2. Update `create-admin-user` Edge Function

Modify the function to allow moderators to create **viewers only**:

| Caller Role | Can Create |
|-------------|------------|
| Admin | admin, moderator, viewer |
| Moderator | viewer only |
| Viewer | none |

**Key Changes:**
- Check if caller is admin OR moderator
- If moderator, restrict role creation to "viewer" only
- Return 403 if moderator tries to create admin/moderator

### 3. Create `manage-user` Edge Function

A new edge function for admin-only user management operations:

**Supported Actions:**
| Action | Description |
|--------|-------------|
| `change-password` | Directly set a new password for a user |
| `send-reset-link` | Send password reset email to user |
| `toggle-active` | Activate or deactivate a user account |

**Security:**
- Admin-only access (403 for non-admins)
- Cannot modify own account for toggle-active
- Password complexity validation for change-password
- Uses `supabase.auth.admin.updateUserById()` for password changes

---

## Frontend Changes

### 4. Update `AdminLayout.tsx`

Allow moderators to see the "Team" navigation item:

```typescript
{ label: "Team", href: "/admin/users", icon: Users, roles: ["admin", "moderator"] },
```

### 5. Update `App.tsx` Route Protection

Allow moderators to access the Team page:

```typescript
<Route
  path="/admin/users"
  element={
    <ProtectedRoute allowedRoles={["admin", "moderator"]}>
      <AdminUsers />
    </ProtectedRoute>
  }
/>
```

### 6. Update `Users.tsx` Page

**Role-Based UI Controls:**

| Feature | Viewer | Moderator | Admin |
|---------|--------|-----------|-------|
| View team list | | ✓ (all) | ✓ (all) |
| Add team member | | ✓ (viewers only) | ✓ (any role) |
| Edit role | | | ✓ |
| Change password | | | ✓ |
| Send reset link | | | ✓ |
| Activate/Deactivate | | | ✓ |
| Delete user | | | ✓ |

**New UI Components:**

1. **Status Badge Column** - Shows "Active" (green) or "Inactive" (red) status
2. **Actions Dropdown Menu** (for admins) containing:
   - Edit Role
   - Change Password (opens dialog)
   - Send Reset Link
   - Activate/Deactivate toggle
   - Remove from Team

3. **Change Password Dialog:**
   - Password input with visibility toggle
   - Generate secure password button
   - Copy password button
   - Validation feedback

4. **Role Restriction for Moderators:**
   - Only show "Viewer" option in role dropdown
   - Remove "Admin" and "Moderator" options when creator is a moderator

---

## Implementation Details

### Edge Function: `manage-user/index.ts`

```typescript
interface ManageUserRequest {
  action: "change-password" | "send-reset-link" | "toggle-active";
  userId: string;
  password?: string; // For change-password
  isActive?: boolean; // For toggle-active
}
```

**change-password flow:**
1. Validate caller is admin
2. Validate password complexity (8+ chars, upper, lower, number)
3. Use `supabaseAdmin.auth.admin.updateUserById(userId, { password })`
4. Return success/error

**send-reset-link flow:**
1. Validate caller is admin
2. Get user email from profiles
3. Generate recovery link with `supabaseAdmin.auth.admin.generateLink()`
4. Send email via Resend
5. Return success

**toggle-active flow:**
1. Validate caller is admin
2. Prevent self-deactivation
3. Update `profiles.is_active` column
4. If deactivating, optionally invalidate sessions
5. Return new status

### Frontend: Users.tsx Updates

**New State Variables:**
```typescript
const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
const [selectedUserForPassword, setSelectedUserForPassword] = useState<UserWithRole | null>(null);
const [newPassword, setNewPassword] = useState("");
```

**New Mutations:**
```typescript
// Change password mutation
const changePasswordMutation = useMutation({
  mutationFn: async ({ userId, password }: { userId: string; password: string }) => {
    const { data, error } = await supabase.functions.invoke("manage-user", {
      body: { action: "change-password", userId, password },
    });
    if (error) throw new Error(error.message);
    if (data?.error) throw new Error(data.error);
    return data;
  },
  onSuccess: () => {
    toast({ title: "Password updated successfully" });
    setPasswordDialogOpen(false);
  },
});

// Send reset link mutation
const sendResetLinkMutation = useMutation({
  mutationFn: async (userId: string) => {
    const { data, error } = await supabase.functions.invoke("manage-user", {
      body: { action: "send-reset-link", userId },
    });
    if (error) throw new Error(error.message);
    if (data?.error) throw new Error(data.error);
    return data;
  },
  onSuccess: () => {
    toast({ title: "Password reset link sent" });
  },
});

// Toggle active mutation
const toggleActiveMutation = useMutation({
  mutationFn: async ({ userId, isActive }: { userId: string; isActive: boolean }) => {
    const { data, error } = await supabase.functions.invoke("manage-user", {
      body: { action: "toggle-active", userId, isActive },
    });
    if (error) throw new Error(error.message);
    if (data?.error) throw new Error(data.error);
    return data;
  },
  onSuccess: (_, { isActive }) => {
    toast({ title: isActive ? "User activated" : "User deactivated" });
    queryClient.invalidateQueries({ queryKey: ["admin-users"] });
  },
});
```

---

## User Interface Changes

### Team Members Table - New Columns

| Name | Email | Role | Status | City | Station | Joined | Actions |
|------|-------|------|--------|------|---------|--------|---------|

**Status Column:**
- Active: Green badge
- Inactive: Red badge with "Deactivated" text

**Actions Column (Admin Only):**
A dropdown menu with:
- Edit Role
- Change Password
- Send Reset Link
- Activate / Deactivate (conditional text)
- Remove from Team (with confirmation)

**Actions Column (Moderator):**
- No actions available (view only)

### Add Team Member Dialog (Moderator View)

When a moderator opens the "Add Team Member" dialog:
- Role dropdown only shows "Viewer"
- Help text explains: "As a moderator, you can only add viewers"

---

## Files to Modify/Create

1. **Database Migration** - Add `is_active` column to profiles
2. `supabase/functions/create-admin-user/index.ts` - Allow moderators to create viewers
3. `supabase/functions/manage-user/index.ts` - **NEW** - Password/status management
4. `supabase/config.toml` - Add manage-user function config
5. `src/App.tsx` - Allow moderator access to /admin/users
6. `src/components/admin/AdminLayout.tsx` - Show Team nav for moderators
7. `src/pages/admin/Users.tsx` - Extensive UI updates for new features
8. `src/integrations/supabase/types.ts` - Will auto-update with is_active column

---

## Security Considerations

1. **RLS on profiles table** - Admin users can already update profiles via existing policies
2. **Edge function auth** - All operations require authentication and role verification
3. **Self-modification prevention** - Users cannot deactivate themselves
4. **Password complexity** - Enforced server-side with same rules as user creation
5. **Moderator restrictions** - Cannot escalate privileges (create admin/moderator)

---

## Access Control Summary

| Action | Viewer | Moderator | Admin |
|--------|--------|-----------|-------|
| View team list | | ✓ | ✓ |
| Add viewer | | ✓ | ✓ |
| Add moderator | | | ✓ |
| Add admin | | | ✓ |
| Edit role | | | ✓ |
| Change password | | | ✓ |
| Send reset link | | | ✓ |
| Activate/Deactivate | | | ✓ |
| Remove user | | | ✓ |
