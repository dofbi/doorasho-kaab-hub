

## Switch to SMTP for Email Sending

### Overview
Replace the Resend REST API with SMTP for sending emails. This can improve deliverability as SMTP is often handled differently by email servers and may have better success rates than API-based sending.

### Current State
All email-sending edge functions currently use the Resend REST API:
- `send-login-verification` - Sends OTP codes for 2FA login
- `verify-login-code` - No email sending
- `send-password-reset` - Sends password reset links
- `send-status-notification` - Sends incident status updates to reporters
- `notify-admin-new-incident` - Notifies admins of new incidents

### Solution
Use **denomailer** (a Deno SMTP client) with Resend's SMTP server. The existing `RESEND_API_KEY` will be reused as the SMTP password.

### SMTP Configuration (Resend)
| Setting | Value |
|---------|-------|
| Host | `smtp.resend.com` |
| Port | `465` (SSL/TLS) |
| Username | `resend` |
| Password | `RESEND_API_KEY` (already configured) |

### Implementation

#### Step 1: Create Shared Email Utility
Create a new shared module for SMTP email sending:

**File: `supabase/functions/_shared/email.ts`**

```typescript
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

export interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
}

export async function sendEmail(options: EmailOptions): Promise<{ success: boolean; error?: string }> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  
  if (!apiKey) {
    console.error("RESEND_API_KEY not configured");
    return { success: false, error: "Email service not configured" };
  }

  const client = new SMTPClient({
    connection: {
      hostname: "smtp.resend.com",
      port: 465,
      tls: true,
      auth: {
        username: "resend",
        password: apiKey,
      },
    },
  });

  try {
    const toAddresses = Array.isArray(options.to) ? options.to : [options.to];
    
    await client.send({
      from: options.from || "Doorasho Kaab <support@doorashokaab.org>",
      to: toAddresses,
      subject: options.subject,
      html: options.html,
    });

    await client.close();
    
    return { success: true };
  } catch (error) {
    console.error("SMTP email error:", error);
    await client.close();
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to send email" 
    };
  }
}
```

#### Step 2: Update Edge Functions

**Changes to each function:**

1. **`send-login-verification/index.ts`**
   - Replace `import { Resend }` with `import { sendEmail }` from shared module
   - Replace `resend.emails.send()` with `sendEmail()`

2. **`send-password-reset/index.ts`**
   - Same pattern as above

3. **`send-status-notification/index.ts`**
   - Same pattern as above

4. **`notify-admin-new-incident/index.ts`**
   - Same pattern as above

#### Example: Updated `send-login-verification/index.ts`

```typescript
import { createClient } from "npm:@supabase/supabase-js@2";
import { sendEmail } from "../_shared/email.ts";
import { 
  getCorsHeaders, 
  handleCorsPreflightRequest, 
  createErrorResponse, 
  createSuccessResponse,
  isValidEmail,
  escapeHtml
} from "../_shared/security.ts";

// ... rest of the code remains similar ...

// Replace the Resend API call:
const emailResult = await sendEmail({
  to: email,
  subject: "Your Doorasho Kaab Login Code",
  html: `<!-- HTML content -->`,
});

if (!emailResult.success) {
  console.error("Email send error:", emailResult.error);
  // ... error handling
}
```

### Files to Create/Modify

| File | Action |
|------|--------|
| `supabase/functions/_shared/email.ts` | Create new |
| `supabase/functions/send-login-verification/index.ts` | Modify |
| `supabase/functions/send-password-reset/index.ts` | Modify |
| `supabase/functions/send-status-notification/index.ts` | Modify |
| `supabase/functions/notify-admin-new-incident/index.ts` | Modify |

### Benefits of SMTP over REST API
- **Better deliverability**: SMTP connections are often treated more favorably by receiving mail servers
- **Connection reuse**: Can send multiple emails over a single connection (for batch sends)
- **More control**: Direct SMTP gives more control over the email sending process
- **Fallback options**: Easier to switch SMTP providers if needed (just change host/credentials)

### No New Secrets Required
The existing `RESEND_API_KEY` secret will be reused as the SMTP password, so no configuration changes are needed in Supabase.

### Testing
After deployment:
1. Go to `/admin/login`
2. Enter valid credentials
3. Verify that the OTP email is received
4. Complete the login flow to confirm everything works

