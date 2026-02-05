
# Add "Supervision" Role to Team Management

## Overview

Add a new user role called **"supervision"** to the existing role hierarchy. The supervision role will have capabilities between moderator and viewer, with the key constraint that only **admins can edit roles** (including changing anyone to/from supervision).

---

## Current Role Hierarchy

| Role | Description |
|------|-------------|
| admin | Full system access |
| moderator | Can manage incidents, view team members they created |
| viewer | Can only view assigned incidents, request status changes |

## New Role Hierarchy

| Role | Description |
|------|-------------|
| admin | Full system access, can edit all roles |
| supervision | Supervisory role (permissions to be defined based on use case) |
| moderator | Can manage incidents, view team members they created |
| viewer | Can only view assigned incidents, request status changes |

---

## Database Changes

### 1. Update the `app_role` Enum

Add 'supervision' to the PostgreSQL enum type:

```sql
ALTER TYPE public.app_role ADD VALUE 'supervision';
```

### 2. Create Database Function for Supervision Role Check

Add a security definer function to check if a user has the supervision role:

```sql
CREATE OR REPLACE FUNCTION public.is_supervision(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT public.has_role(_user_id, 'supervision')
$$;
```

### 3. Update `is_admin_user` Function (Optional)

If supervision users should have admin panel access:

```sql
CREATE OR REPLACE FUNCTION public.is_admin_user(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('admin', 'moderator', 'viewer', 'supervision')
  )
$$;
```

### 4. Update `get_user_role` Function

Update role priority ordering to include supervision:

```sql
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id uuid)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT role
  FROM public.user_roles
  WHERE user_id = _user_id
  ORDER BY 
    CASE role 
      WHEN 'admin' THEN 1 
      WHEN 'supervision' THEN 2
      WHEN 'moderator' THEN 3 
      WHEN 'viewer' THEN 4 
    END
  LIMIT 1
$$;
```

---

## Edge Function Changes

### 5. Update `create-admin-user/index.ts`

Update the valid roles list and type definition:

```typescript
interface CreateUserRequest {
  email: string;
  password: string;
  fullName: string;
  role: "admin" | "moderator" | "viewer" | "supervision";
  currentCity?: string;
  pollingStationId?: string;
}

// Update valid roles
const validRoles = ["admin", "moderator", "viewer", "supervision"];
```

**Access Control:**
- Admins can create users with any role (including supervision)
- Moderators can only create viewers (unchanged)
- Supervision role creation is admin-only

---

## Frontend Changes

### 6. Update `AuthContext.tsx`

Add isSupervision flag:

```typescript
interface AuthContextType {
  // ... existing fields
  isSupervision: boolean;
}

const value: AuthContextType = {
  // ... existing values
  isSupervision: userRole === "supervision",
};
```

### 7. Update `AdminLayout.tsx`

Update the AppRole type and navItems to include supervision access:

```typescript
type AppRole = "admin" | "moderator" | "viewer" | "supervision";

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, roles: ["admin"] },
  { label: "Incidents", href: "/admin/incidents", icon: FileText, roles: ["admin", "moderator", "viewer", "supervision"] },
  // ... other items - determine which pages supervision can access
  { label: "Team", href: "/admin/users", icon: Users, roles: ["admin", "moderator"] },
  { label: "Settings", href: "/admin/settings", icon: Settings, roles: ["admin", "moderator", "viewer", "supervision"] },
];
```

### 8. Update `App.tsx` Routes

Add supervision to allowed roles where appropriate:

```typescript
<Route
  path="/admin/incidents"
  element={
    <ProtectedRoute allowedRoles={["admin", "moderator", "viewer", "supervision"]}>
      <AdminIncidents />
    </ProtectedRoute>
  }
/>
```

### 9. Update `Users.tsx`

**Add supervision to available roles (admin only):**

```typescript
const availableRoles: AppRole[] = isAdmin 
  ? ["viewer", "moderator", "supervision", "admin"] 
  : ["viewer"];
```

**Update Edit Role dialog options:**

```typescript
<SelectItem value="viewer">Viewer</SelectItem>
<SelectItem value="supervision">Supervision</SelectItem>
<SelectItem value="moderator">Moderator</SelectItem>
<SelectItem value="admin">Admin</SelectItem>
```

**Update role badge variant:**

```typescript
const getRoleBadgeVariant = (role: AppRole) => {
  switch (role) {
    case "admin":
      return "default";
    case "supervision":
      return "secondary"; // Or a distinct style
    case "moderator":
      return "secondary";
    default:
      return "outline";
  }
};
```

**Update role description text:**

```typescript
<p className="text-xs text-muted-foreground">
  Viewers can view incidents. Supervision can oversee operations. 
  Moderators can update incidents. Admins have full access.
</p>
```

---

## Files to Modify/Create

| File | Change Type |
|------|-------------|
| Database Migration | Add 'supervision' to app_role enum, create is_supervision function, update get_user_role |
| `supabase/functions/create-admin-user/index.ts` | Add supervision to valid roles |
| `src/contexts/AuthContext.tsx` | Add isSupervision flag |
| `src/components/admin/AdminLayout.tsx` | Update AppRole type, add supervision to nav items |
| `src/App.tsx` | Add supervision to route allowedRoles |
| `src/pages/admin/Users.tsx` | Add supervision to role dropdowns and badge variants |
| `src/integrations/supabase/types.ts` | Will auto-update after migration |

---

## Access Control Summary

| Feature | Viewer | Supervision | Moderator | Admin |
|---------|--------|-------------|-----------|-------|
| View incidents (assigned) | Y | TBD | | |
| View all incidents | | TBD | Y | Y |
| Edit incidents | | TBD | Y | Y |
| View team | | | Y (own) | Y (all) |
| Add team members | | | Y (viewers) | Y (all) |
| Edit roles | | | | Y |
| Activate/deactivate | | | Y (own) | Y (all) |
| Delete users | | | Y (own) | Y (all) |

*TBD = To Be Determined based on your specific requirements*

---

## Important Clarification Needed

Before implementation, please clarify what permissions the **supervision** role should have:

1. **Incident Access**: Should supervision see all incidents or only assigned ones?
2. **Incident Editing**: Can supervision edit incident details or just view?
3. **Team Visibility**: Should supervision see team members?
4. **Navigation Access**: Which admin pages should supervision access?
5. **Status Changes**: Can supervision change statuses directly or request changes like viewers?

The implementation above sets up the infrastructure. The specific permissions can be adjusted based on your answers.

---

## Security Notes

1. **Role editing remains admin-only** - The "Edit Role" button only appears for admins
2. **No privilege escalation** - Moderators cannot create supervision accounts
3. **Database-level enforcement** - RLS policies will need updates for supervision-specific access
4. **Function-level validation** - Edge functions validate roles server-side
