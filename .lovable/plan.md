
# Change User Management from Invitations to Direct Admin Addition

## Overview

Currently, the admin user management works via an **invitation-based system**:
1. Admin sends an email invitation with a unique token
2. User clicks the link and creates their own password
3. Account is created with the assigned role

You want to change this to a **direct addition model** where:
1. Admin fills in email, password, name, and role directly
2. User account is created immediately
3. User can log in right away with the provided credentials

---

## Changes Required

### 1. Create New Edge Function: `create-admin-user`

Replace the invitation flow with a new edge function that:
- Accepts email, password, full name, and role
- Verifies the calling user is an admin
- Creates the user account directly using Supabase Admin API
- Assigns the role to the `user_roles` table
- Returns success/failure status

**Key functionality:**
```
POST /functions/v1/create-admin-user
Body: { email, password, fullName, role }
```

### 2. Update `src/pages/admin/Users.tsx`

Modify the UI to:
- Change dialog title from "Invite Member" to "Add Team Member"
- Add password field (with show/hide toggle)
- Add full name field
- Update button text from "Send Invitation" to "Create User"
- Remove the "Pending Invitations" section (no longer needed)
- Update the mutation to call the new edge function

**New dialog fields:**
| Field | Type | Required |
|-------|------|----------|
| Full Name | text | Yes |
| Email | email | Yes |
| Password | password | Yes |
| Role | select | Yes |

### 3. Cleanup (Optional)

The following can be removed or kept for historical purposes:
- `supabase/functions/send-admin-invite/index.ts` - Delete
- `supabase/functions/accept-admin-invite/index.ts` - Delete
- `src/pages/admin/AcceptInvite.tsx` - Delete
- Route `/admin/accept-invite` in `App.tsx` - Remove
- `admin_invitations` table - Can be kept for audit trail or deleted

---

## Technical Implementation

### New Edge Function: `create-admin-user/index.ts`

```text
1. Verify Authorization header (Bearer token)
2. Verify calling user has admin role
3. Validate input (email, password >= 6 chars, role)
4. Check if user already exists
5. Create user via supabaseAdmin.auth.admin.createUser()
6. Insert role into user_roles table
7. Return success with created user info
```

### Updated Users.tsx Dialog

The form will collect:
- Full Name (text input)
- Email Address (email input)
- Password (password input with visibility toggle)
- Role (select: viewer, moderator, admin)

### Password Requirements
- Minimum 6 characters (matching existing validation)
- Show password strength indicator (optional enhancement)

---

## Files to Create

| File | Purpose |
|------|---------|
| `supabase/functions/create-admin-user/index.ts` | New edge function for direct user creation |

## Files to Modify

| File | Changes |
|------|---------|
| `src/pages/admin/Users.tsx` | Replace invite dialog with add user dialog, remove pending invitations section |
| `src/App.tsx` | Remove AcceptInvite route |

## Files to Delete

| File | Reason |
|------|--------|
| `supabase/functions/send-admin-invite/index.ts` | No longer needed |
| `supabase/functions/accept-admin-invite/index.ts` | No longer needed |
| `src/pages/admin/AcceptInvite.tsx` | No longer needed |

---

## Security Considerations

- The new edge function uses `SUPABASE_SERVICE_ROLE_KEY` to create users
- Admin role verification happens server-side before user creation
- Password is sent over HTTPS and never logged
- User's email is automatically confirmed (`email_confirm: true`)

---

## User Experience

**Before (Invitation Flow):**
1. Admin enters email and role → clicks "Send Invitation"
2. User receives email → clicks link
3. User enters name and password → clicks "Create Account"
4. User redirected to login

**After (Direct Addition):**
1. Admin enters name, email, password, and role → clicks "Create User"
2. User can immediately log in with provided credentials
3. Admin can optionally share credentials via their preferred method

---

## Database Changes

No schema changes required. The `admin_invitations` table can remain for audit purposes or be cleaned up separately if desired.
