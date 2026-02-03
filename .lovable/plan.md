

# Admin Notification on New Incident Report

## Overview

Implement a notification system that sends email alerts to all admin users whenever a citizen submits a new incident report through the public form.

---

## Architecture

The solution follows the existing notification pattern:

1. **New Edge Function**: Create `notify-admin-new-incident` to fetch admin emails and send notifications
2. **Frontend Trigger**: Call the edge function from `Report.tsx` after successful submission
3. **Uses Existing Infrastructure**: Leverages the Resend API key and security utilities already in place

---

## Implementation Steps

### Step 1: Create Edge Function

Create a new edge function at `supabase/functions/notify-admin-new-incident/index.ts`:

**Key functionality:**
- Query admin user emails from `profiles` joined with `user_roles` where `role = 'admin'`
- Send formatted HTML email to all admins with incident details
- Include direct link to view the incident in the admin dashboard
- Use existing security utilities (`getCorsHeaders`, `escapeHtml`, etc.)

**Email content will include:**
- Tracking code
- Incident type
- Title/Location
- Submission timestamp
- Direct link to `/admin/incidents/{id}`

### Step 2: Update Config

Add the new function to `supabase/config.toml`:

```toml
[functions.notify-admin-new-incident]
verify_jwt = false
```

This allows public users to trigger the notification without authentication.

### Step 3: Trigger from Report.tsx

After successful incident insertion (line 261 in Report.tsx), add a non-blocking call to the edge function:

```typescript
// After setTrackingCode(code) - line 261
// Notify admins (fire-and-forget, don't block success)
fetch(
  `https://xclymrsgvnenmdndratd.supabase.co/functions/v1/notify-admin-new-incident`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      incidentId: incidentId,
      trackingCode: code,
      incidentTitle: title,
      incidentType: formData.incidentType,
      location: formData.location,
      region: formData.region || null,
    }),
  }
).catch(err => console.error("Admin notification failed:", err));
```

**Important**: The notification is fire-and-forget - if it fails, the user still sees success since their report was saved.

---

## Security Considerations

| Concern | Mitigation |
|---------|------------|
| CORS | Uses existing `getCorsHeaders()` with domain validation |
| XSS in emails | All user input escaped with `escapeHtml()` |
| Admin email exposure | Emails queried server-side using service role, never exposed to client |
| Spam potential | Rate limiting can be added if needed, but incident submission already has natural barriers |

---

## Files to Create/Modify

| File | Action |
|------|--------|
| `supabase/functions/notify-admin-new-incident/index.ts` | **Create** - New edge function |
| `supabase/config.toml` | **Modify** - Add function config |
| `src/pages/Report.tsx` | **Modify** - Add edge function call after submission |

---

## Email Template Preview

The admin notification email will include:

- **Header**: "New Incident Report Submitted"
- **Details box**: Tracking code, incident type, location, region, timestamp
- **Call to action**: "View Incident" button linking to admin dashboard
- **Footer**: Automated message disclaimer

---

## Dependencies

- Uses existing `RESEND_API_KEY` secret (already configured)
- Uses existing `_shared/security.ts` utilities
- Uses service role key to query admin emails (already available as `SUPABASE_SERVICE_ROLE_KEY`)

