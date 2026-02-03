
# Update Email Sender Address

## Overview

Change the "from" email address in all notification emails from `noreply@resend.dev` to `support@doorashokaab.org`.

---

## Important: Domain Verification Required

Before this change will work, you must verify your domain `doorashokaab.org` with Resend:

1. Go to [Resend Domains](https://resend.com/domains)
2. Click "Add Domain" and enter `doorashokaab.org`
3. Add the DNS records Resend provides (SPF, DKIM, DMARC)
4. Wait for verification to complete (usually a few minutes to hours)

Without domain verification, emails from `support@doorashokaab.org` will fail to send.

---

## Changes

Update the `from` field in three edge functions:

| File | Current | New |
|------|---------|-----|
| `notify-admin-new-incident/index.ts` | `Election Monitor <noreply@resend.dev>` | `Doorasho Kaab <support@doorashokaab.org>` |
| `send-status-notification/index.ts` | `Election Monitor <noreply@resend.dev>` | `Doorasho Kaab <support@doorashokaab.org>` |
| `send-password-reset/index.ts` | `Election Monitor <noreply@resend.dev>` | `Doorasho Kaab <support@doorashokaab.org>` |

---

## Code Changes

### notify-admin-new-incident/index.ts (Line 130)
```typescript
// Before
from: "Election Monitor <noreply@resend.dev>",

// After
from: "Doorasho Kaab <support@doorashokaab.org>",
```

### send-status-notification/index.ts (Line 94)
```typescript
// Before
from: "Election Monitor <noreply@resend.dev>",

// After
from: "Doorasho Kaab <support@doorashokaab.org>",
```

### send-password-reset/index.ts (Line 101)
```typescript
// Before
from: "Election Monitor <noreply@resend.dev>",

// After
from: "Doorasho Kaab <support@doorashokaab.org>",
```

---

## Result

After implementation and domain verification:
- Admin notifications for new incidents will come from `support@doorashokaab.org`
- Status update emails to reporters will come from `support@doorashokaab.org`
- Password reset emails will come from `support@doorashokaab.org`

All emails will show "Doorasho Kaab" as the sender name, matching your brand.
