

# Add Real-Time Notification Updates

## Overview

Implement Supabase Realtime subscriptions to automatically update notifications when new ones arrive, without requiring a page refresh.

---

## How It Works

When a new incident is submitted, the Edge Function inserts a notification into the `admin_notifications` table. With Realtime enabled:

1. Supabase broadcasts a `postgres_changes` event
2. The client receives this event via a channel subscription
3. React Query cache is invalidated, triggering a refetch
4. The UI updates immediately with the new notification

---

## Implementation

### Step 1: Create a Real-Time Subscription Hook

Add a new `useNotificationsRealtime` hook that subscribes to the `admin_notifications` table:

```typescript
export function useNotificationsRealtime() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel(`admin-notifications-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'admin_notifications',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          // Invalidate queries to fetch fresh data
          queryClient.invalidateQueries({ queryKey: ["admin-notifications", user.id] });
          queryClient.invalidateQueries({ queryKey: ["admin-notifications-unread-count", user.id] });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'admin_notifications',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["admin-notifications", user.id] });
          queryClient.invalidateQueries({ queryKey: ["admin-notifications-unread-count", user.id] });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'admin_notifications',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["admin-notifications", user.id] });
          queryClient.invalidateQueries({ queryKey: ["admin-notifications-unread-count", user.id] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, queryClient]);
}
```

### Step 2: Integrate in NotificationBell Component

Call the hook in the `NotificationBell` component to enable real-time updates:

```typescript
import { useNotifications, useUnreadCount, useMarkAsRead, useMarkAllAsRead, useNotificationsRealtime } from "@/hooks/useNotifications";

export function NotificationBell() {
  // Enable real-time subscription
  useNotificationsRealtime();
  
  const navigate = useNavigate();
  const { data: notifications = [] } = useNotifications();
  // ... rest of component
}
```

### Step 3: Integrate in Notifications Page

Also add real-time updates to the full notifications page:

```typescript
import { useNotificationsRealtime } from "@/hooks/useNotifications";

export default function Notifications() {
  // Enable real-time subscription
  useNotificationsRealtime();
  
  // ... rest of component
}
```

---

## Database Configuration

Supabase Realtime is enabled by default for all tables. However, we need to ensure the `admin_notifications` table has Realtime enabled in the Supabase dashboard or via SQL:

```sql
-- Enable realtime for admin_notifications (if not already enabled)
ALTER PUBLICATION supabase_realtime ADD TABLE admin_notifications;
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/hooks/useNotifications.ts` | Add `useNotificationsRealtime` hook |
| `src/components/admin/NotificationBell.tsx` | Call `useNotificationsRealtime()` |
| `src/pages/admin/Notifications.tsx` | Call `useNotificationsRealtime()` |
| Database migration | Enable Realtime for `admin_notifications` table |

---

## User Experience

| Scenario | Before | After |
|----------|--------|-------|
| New incident submitted | Badge shows on next page refresh | Badge updates instantly |
| Another admin marks as read | No visibility | Updates in real-time |
| Notification deleted | Refresh required | Removes instantly |

---

## Technical Notes

- Channel name includes user ID to ensure proper filtering per user
- Uses React Query cache invalidation for consistency with existing data flow
- Subscription is cleaned up on component unmount to prevent memory leaks
- Filter `user_id=eq.${user.id}` ensures users only receive their own notifications

