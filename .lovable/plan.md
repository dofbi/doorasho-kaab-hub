
The notification dropdown is `NotificationBell` (used in admin header). Items use the default `DropdownMenuItem` focus style: `focus:bg-accent focus:text-accent-foreground`. User wants hover/focus to use the **secondary** color.

### Scope
Only target the NotificationBell dropdown — not all DropdownMenuItems globally (would affect every admin menu).

### Fix
In `src/components/admin/NotificationBell.tsx`:
1. Add `focus:bg-secondary focus:text-secondary-foreground` to the notification list `DropdownMenuItem` (merge into existing `cn()` className).
2. Also add the same classes to the bottom "View all notifications" `DropdownMenuItem`.
3. Replace the unread highlight `bg-primary/5` with `bg-secondary/20` so unread state matches the secondary palette (optional but consistent — will include).

### Files to change
- `src/components/admin/NotificationBell.tsx` — add secondary focus classes to both `DropdownMenuItem` instances
