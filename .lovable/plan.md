

# Show Notification Bell on All Devices with Dropdown Panel

## Overview

Update the Header component to display the notification bell on all devices (mobile, tablet, and desktop) and replace the current toast-only behavior with a proper notification dropdown panel.

---

## Current Issue

- The notification bell button is inside `<div className="hidden lg:flex">` (line 128), making it **desktop-only**
- On click, it only shows a toast message: "Notifications coming soon"
- The admin panel already has a working `NotificationBell` component with a full dropdown panel

---

## Solution

Reuse the existing `NotificationBell` component from the admin panel, which already includes:
- Bell icon with unread count badge
- Dropdown panel with recent notifications
- Mark as read functionality
- Link to view all notifications

---

## Implementation Steps

### Step 1: Import NotificationBell Component

Add the import at the top of `Header.tsx`:
```typescript
import { NotificationBell } from "@/components/admin/NotificationBell";
```

### Step 2: Add Notification Bell to Mobile Header Area

Add the bell next to the mobile menu button (before line 201) so it appears on all screen sizes:

```tsx
{/* Mobile Actions - visible on all devices */}
<div className="flex items-center gap-2">
  {showNotifications && <NotificationBell />}
  
  {/* Mobile menu button - only on mobile */}
  <div className="lg:hidden">
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
    >
      <span className="sr-only">Open menu</span>
      {mobileMenuOpen ? (
        <X className="h-6 w-6" />
      ) : (
        <Menu className="h-6 w-6" />
      )}
    </Button>
  </div>
</div>
```

### Step 3: Remove Duplicate Desktop Bell

Remove the old toast-based bell button from the desktop actions section (lines 139-149), since the new one is visible on all devices.

### Step 4: Clean Up Unused Code

Remove the unused `handleNotificationClick` function (lines 69-74) since the NotificationBell handles its own click logic.

---

## Visual Changes

| Device | Before | After |
|--------|--------|-------|
| Mobile | No bell visible | Bell icon with dropdown panel |
| Tablet | No bell visible | Bell icon with dropdown panel |
| Desktop | Bell with toast message | Bell with dropdown panel |

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/layout/Header.tsx` | Import NotificationBell, restructure header actions, remove duplicate bell |

---

## Technical Notes

- The `NotificationBell` component uses the same `useNotifications` hook, which queries `admin_notifications` table
- Works only for logged-in users (non-logged-in users won't see notifications even if bell shows)
- Dropdown has proper `bg-background` and high z-index to avoid transparency issues

