

# Fix Notification Bell Not Showing Notifications

## Problem Analysis

The notification bell is not showing any notifications because:

1. **CORS Origin Mismatch**: The request originates from `*.lovableproject.com` but the edge function only allows `*.lovable.app` domains
2. **Missing Authorization Header**: The fetch call to the edge function doesn't include the user's auth token (the anon key)
3. **Network Request Failure**: The network logs show `Error: Failed to fetch` for the POST to `notify-admin-new-incident`

Looking at the network requests:
```
Request: POST https://xclymrsgvnenmdndratd.supabase.co/functions/v1/notify-admin-new-incident
Error: Failed to fetch
```

The CORS preflight (OPTIONS) succeeds with status 200, but the actual POST fails because the origin is rejected.

---

## Root Cause

In `supabase/functions/_shared/security.ts`:
```typescript
const PRODUCTION_ORIGINS = [
  'https://doorasho-kaab-hub.lovable.app',
];

const LOVABLE_PREVIEW_PATTERN = /^https:\/\/id-preview--[a-f0-9-]+\.lovable\.app$/;
```

The actual origin is:
```
https://935c1c07-26a6-419d-a8bd-dd00e5d1e76c.lovableproject.com
```

This doesn't match either pattern since it uses `.lovableproject.com` (not `.lovable.app`).

---

## Solution

### Step 1: Update CORS Configuration

Add support for the Lovable project domain pattern in the security shared module:

```typescript
// Lovable preview and project domain patterns
const LOVABLE_PREVIEW_PATTERN = /^https:\/\/id-preview--[a-f0-9-]+\.lovable\.app$/;
const LOVABLE_PROJECT_PATTERN = /^https:\/\/[a-f0-9-]+\.lovableproject\.com$/;

// Check if origin is allowed
const isAllowed = PRODUCTION_ORIGINS.includes(origin) || 
                  LOVABLE_PREVIEW_PATTERN.test(origin) ||
                  LOVABLE_PROJECT_PATTERN.test(origin);
```

### Step 2: Add Authorization Headers to Fetch

Update `Report.tsx` to include the API key in the request headers. Using `supabase.functions.invoke()` is the recommended approach as it handles auth automatically:

```typescript
// Instead of raw fetch
supabase.functions.invoke('notify-admin-new-incident', {
  body: {
    incidentId: incidentId,
    trackingCode: code,
    incidentTitle: title,
    incidentType: formData.incidentType,
    location: formData.location,
    region: formData.region || null,
    city: formData.city || null,
    district: formData.district || null,
    priority: formData.priority || null,
    incidentDate: formData.date || null,
    incidentTime: formData.time || null,
  },
}).catch(err => console.error("Admin notification failed:", err));
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `supabase/functions/_shared/security.ts` | Add `LOVABLE_PROJECT_PATTERN` for `.lovableproject.com` domains |
| `src/pages/Report.tsx` | Use `supabase.functions.invoke()` instead of raw `fetch()` |

---

## Technical Details

### Why `supabase.functions.invoke()` is Better

1. **Automatic Auth**: Includes the JWT token in headers if user is logged in
2. **Anon Key**: Always includes the `apikey` header with the anon key
3. **Proper CORS**: Uses the correct origin and headers
4. **Type Safety**: Better TypeScript integration

### CORS Pattern Explanation

The new pattern `/^https:\/\/[a-f0-9-]+\.lovableproject\.com$/` matches:
- `https://935c1c07-26a6-419d-a8bd-dd00e5d1e76c.lovableproject.com` (current preview)
- Any other Lovable project subdomain

---

## Expected Result After Fix

1. When an incident is submitted, the edge function will be called successfully
2. In-app notifications will be created in the `admin_notifications` table
3. The notification bell will show the unread count badge
4. Clicking the bell will show the notification in the dropdown
5. Real-time updates will work immediately (already implemented)

