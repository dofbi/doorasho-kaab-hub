
# Add Admin Avatar and Notification Bell to Admin Dashboard Header

## Overview

Add a sticky desktop header to the admin dashboard that displays the user's avatar and notification bell, providing quick access to profile/notifications without scrolling to the sidebar.

---

## Changes

### 1. Create a `useProfile` Hook

Create a new reusable hook to fetch the current user's profile data (avatar and name).

**File**: `src/hooks/useProfile.ts` (new file)

```typescript
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export function useProfile() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, avatar_url")
        .eq("id", user.id)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });
}
```

---

### 2. Update AdminLayout to Add Desktop Header

**File**: `src/components/admin/AdminLayout.tsx`

Add a sticky header inside the main content area (visible on desktop) that includes:
- Page title area (left side)
- Notification bell + Avatar dropdown (right side)

**New desktop header section** (inside `<main>`, before `{children}`):

```tsx
{/* Desktop Header */}
<header className="hidden lg:flex sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border px-6 lg:px-8 py-4 items-center justify-end gap-4">
  <NotificationBell />
  
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="ghost" className="relative h-9 w-9 rounded-full">
        <Avatar className="h-9 w-9">
          <AvatarImage src={profile?.avatar_url || undefined} alt="Profile" />
          <AvatarFallback className="bg-primary text-primary-foreground text-sm">
            {getUserInitials()}
          </AvatarFallback>
        </Avatar>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-56">
      <DropdownMenuLabel className="font-normal">
        <div className="flex flex-col space-y-1">
          <p className="text-sm font-medium leading-none">
            {profile?.full_name || user?.email}
          </p>
          {userRole && (
            <p className="text-xs leading-none text-muted-foreground capitalize">
              {userRole}
            </p>
          )}
        </div>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <DropdownMenuItem asChild>
        <NavLink to="/admin/settings" className="cursor-pointer">
          <Settings className="mr-2 h-4 w-4" />
          Settings
        </NavLink>
      </DropdownMenuItem>
      <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
        <LogOut className="h-4 w-4 mr-2" />
        Sign Out
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</header>
```

---

### 3. Update Sidebar User Section with Avatar

Replace the generic `User` icon in the sidebar with the actual avatar.

**Current** (lines 150-162):
```tsx
<div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
  <User className="h-4 w-4 text-primary" />
</div>
```

**New**:
```tsx
<Avatar className="h-9 w-9">
  <AvatarImage src={profile?.avatar_url || undefined} alt="Profile" />
  <AvatarFallback className="bg-primary/10 text-primary text-sm">
    {getUserInitials()}
  </AvatarFallback>
</Avatar>
```

---

### 4. Update Mobile Header Avatar

Replace the mobile header's `User` icon with the actual avatar as well.

---

## Visual Layout

```text
┌─────────────────────────────────────────────────────────────┐
│ [Sidebar]    │                    [🔔] [Avatar ▼]           │ ← New desktop header
│              │─────────────────────────────────────────────│
│ Dashboard    │                                              │
│ Incidents    │           Dashboard Content                  │
│ ...          │                                              │
│              │                                              │
│ ─────────────│                                              │
│ [Avatar]     │                                              │
│ user@email   │                                              │
│ admin        │                                              │
│ [Sign Out]   │                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## New Imports Required

In `AdminLayout.tsx`:
```typescript
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useProfile } from "@/hooks/useProfile";
```

---

## Result

After implementation:
- Desktop users will see a sticky header with notification bell and avatar dropdown
- Clicking the avatar shows a dropdown with profile name, role, settings link, and sign out
- The sidebar user section will also display the actual avatar image
- Mobile header will show the real avatar instead of a generic icon
- Profile data is fetched using a reusable hook with React Query caching
