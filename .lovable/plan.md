
# Role-Based Access Control for Admin Dashboard

## Overview

Implement granular role-based access control so that:
- **Viewers**: Can only view incidents (read-only access)
- **Moderators**: Can view and update incidents, but cannot delete them
- **Admins**: Full access to all features

---

## Changes Required

### 1. Update Route Protection in `App.tsx`

Add `allowedRoles` prop to all admin routes to restrict access:

| Route | Allowed Roles |
|-------|---------------|
| `/admin` (Dashboard) | admin only |
| `/admin/incidents` | admin, moderator, viewer |
| `/admin/incidents/:id` | admin, moderator, viewer |
| All other admin routes | admin only |

**Key Change**: Viewers and moderators will be redirected to incidents page after login, and will only see the incidents-related pages.

---

### 2. Filter Navigation Items in `AdminLayout.tsx`

Show different navigation items based on user role:

| Role | Visible Navigation Items |
|------|--------------------------|
| Viewer | Incidents, Settings (profile only) |
| Moderator | Incidents, Settings (profile only) |
| Admin | All items (Dashboard, Incidents, Form Builder, Content, Pages, Widgets, Categories, Tags, Polling Stations, Site Settings, Team, Settings) |

**Implementation**: Add a `roles` property to each nav item and filter based on `userRole`.

---

### 3. Update `Incidents.tsx` Page

**For Viewers:**
- Hide bulk delete button
- Hide individual delete functionality in list
- Disable checkbox selection for bulk actions

**For Moderators:**
- Hide bulk delete button
- Hide individual delete functionality

**For Admins:**
- Full functionality (no changes)

---

### 4. Update `IncidentDetail.tsx` Page

**For Viewers:**
- Hide status update controls
- Hide assignee selection
- Hide add note functionality
- Hide coordinate editing
- Hide delete button
- Show all information as read-only

**For Moderators:**
- Allow status updates ✓
- Allow assignee changes ✓
- Allow adding notes ✓
- Allow coordinate editing ✓
- Hide delete button ✗

**For Admins:**
- Full functionality including delete

---

### 5. Update Admin Login Redirect

After login, redirect users to their appropriate landing page:
- **Admin**: `/admin` (Dashboard)
- **Moderator/Viewer**: `/admin/incidents`

---

## Detailed Implementation

### File: `src/App.tsx`

Update routes to include role restrictions:

```typescript
// Admin-only routes
<Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
<Route path="/admin/form-builder" element={<ProtectedRoute allowedRoles={["admin"]}><AdminFormBuilder /></ProtectedRoute>} />
// ... other admin-only routes

// Incident routes (all roles)
<Route path="/admin/incidents" element={<ProtectedRoute allowedRoles={["admin", "moderator", "viewer"]}><AdminIncidents /></ProtectedRoute>} />
<Route path="/admin/incidents/:id" element={<ProtectedRoute allowedRoles={["admin", "moderator", "viewer"]}><AdminIncidentDetail /></ProtectedRoute>} />

// Settings (all roles - for profile management)
<Route path="/admin/settings" element={<ProtectedRoute><AdminSettings /></ProtectedRoute>} />
```

---

### File: `src/components/admin/AdminLayout.tsx`

Add role-based navigation filtering:

```typescript
const navItems = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, roles: ["admin"] },
  { label: "Incidents", href: "/admin/incidents", icon: FileText, roles: ["admin", "moderator", "viewer"] },
  { label: "Form Builder", href: "/admin/form-builder", icon: FormInput, roles: ["admin"] },
  { label: "Content", href: "/admin/content", icon: Newspaper, roles: ["admin"] },
  { label: "Pages", href: "/admin/pages", icon: FileText, roles: ["admin"] },
  { label: "Widgets", href: "/admin/widgets", icon: LayoutGrid, roles: ["admin"] },
  { label: "Categories", href: "/admin/categories", icon: FolderTree, roles: ["admin"] },
  { label: "Tags", href: "/admin/tags", icon: Tag, roles: ["admin"] },
  { label: "Polling Stations", href: "/admin/polling-stations", icon: MapPin, roles: ["admin"] },
  { label: "Site Settings", href: "/admin/site-settings", icon: Palette, roles: ["admin"] },
  { label: "Team", href: "/admin/users", icon: Users, roles: ["admin"] },
  { label: "Settings", href: "/admin/settings", icon: Settings, roles: ["admin", "moderator", "viewer"] },
];

// Filter navigation based on role
const filteredNavItems = navItems.filter(item => 
  item.roles.includes(userRole as string)
);
```

---

### File: `src/pages/admin/Incidents.tsx`

Add role-based UI controls:

```typescript
// Import useAuth and check roles
const { user, isAdmin, isModerator, isViewer } = useAuth();
const canDelete = isAdmin; // Only admins can delete

// Hide bulk delete button for non-admins
{canDelete && selectedIncidents.size > 0 && (
  <Button variant="destructive" onClick={() => setShowDeleteDialog(true)}>
    <Trash2 className="h-4 w-4 mr-2" />
    Delete Selected ({selectedIncidents.size})
  </Button>
)}

// Hide checkbox column for viewers
{canDelete && (
  <TableHead className="w-[50px]">...</TableHead>
)}
```

---

### File: `src/pages/admin/IncidentDetail.tsx`

Add role-based controls:

```typescript
const { user, isAdmin, isModerator, isViewer } = useAuth();
const canUpdate = isAdmin || isModerator;
const canDelete = isAdmin;

// Hide delete button for non-admins
{canDelete && (
  <AlertDialog>...</AlertDialog>
)}

// Disable update controls for viewers
{canUpdate && (
  <div className="status-update-section">...</div>
)}
```

---

### File: `src/pages/admin/Login.tsx`

Update redirect after login:

```typescript
// After successful login, redirect based on role
const redirectPath = userRole === "admin" ? "/admin" : "/admin/incidents";
navigate(from?.pathname || redirectPath, { replace: true });
```

---

## Access Control Summary

| Feature | Viewer | Moderator | Admin |
|---------|--------|-----------|-------|
| View incidents list | ✓ | ✓ | ✓ |
| View incident details | ✓ | ✓ | ✓ |
| Update incident status | ✗ | ✓ | ✓ |
| Assign incidents | ✗ | ✓ | ✓ |
| Add notes to incidents | ✗ | ✓ | ✓ |
| Edit coordinates | ✗ | ✓ | ✓ |
| Delete incidents | ✗ | ✗ | ✓ |
| Access Dashboard | ✗ | ✗ | ✓ |
| Access Content/Pages/etc. | ✗ | ✗ | ✓ |
| Access Site Settings | ✗ | ✗ | ✓ |
| Access Team Management | ✗ | ✗ | ✓ |
| Manage own profile | ✓ | ✓ | ✓ |

---

## Files to Modify

1. `src/App.tsx` - Add allowedRoles to routes
2. `src/components/admin/AdminLayout.tsx` - Filter navigation by role
3. `src/pages/admin/Incidents.tsx` - Hide delete UI for non-admins
4. `src/pages/admin/IncidentDetail.tsx` - Hide/disable controls based on role
5. `src/pages/admin/Login.tsx` - Role-based redirect after login
6. `src/contexts/AuthContext.tsx` - Add `isViewer` helper (already exists)
