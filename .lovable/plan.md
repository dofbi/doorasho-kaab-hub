
# Show Only Unread Notifications in Bell Dropdown

## Overview

Update the notification bell dropdown to display only unread notifications instead of the 5 most recent notifications (which may include already-read items). This provides a more focused view of what needs attention.

---

## Current Behavior

The dropdown currently shows the 5 most recent notifications regardless of read status:
```typescript
const recentNotifications = notifications.slice(0, 5);
```

---

## Proposed Change

Filter to show only unread notifications (up to 5):
```typescript
const unreadNotifications = notifications.filter(n => !n.is_read).slice(0, 5);
```

---

## Changes Required

### File: `src/components/admin/NotificationBell.tsx`

| Line | Change |
|------|--------|
| 27 | Replace `recentNotifications` with `unreadNotifications` that filters for `is_read === false` |
| 72-76 | Update empty state message from "No notifications yet" to "No unread notifications" |
| 77-101 | Update to use `unreadNotifications` instead of `recentNotifications` |

---

## Updated Logic

```text
Before:
┌─────────────────────────────────────┐
│ Notifications          Mark all read│
├─────────────────────────────────────┤
│ ● Unread notification 1             │
│   Read notification 2               │
│ ● Unread notification 3             │
│   Read notification 4               │
│   Read notification 5               │
├─────────────────────────────────────┤
│       View all notifications        │
└─────────────────────────────────────┘

After:
┌─────────────────────────────────────┐
│ Notifications          Mark all read│
├─────────────────────────────────────┤
│ ● Unread notification 1             │
│ ● Unread notification 2             │
│ ● Unread notification 3             │
│ ● Unread notification 4             │
│ ● Unread notification 5             │
├─────────────────────────────────────┤
│       View all notifications        │
└─────────────────────────────────────┘
```

---

## Files to Modify

| File | Change |
|------|--------|
| `src/components/admin/NotificationBell.tsx` | Filter notifications to show only unread items |
