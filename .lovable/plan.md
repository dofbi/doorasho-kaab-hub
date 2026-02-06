
## Change Email Sender Domain to support.doorashokaab.org

### Overview
Update the email sender address in all edge functions from `support@doorashokaab.org` to use the verified subdomain `support.doorashokaab.org`.

### Changes Required

The following 4 edge functions need their `from` address updated:

| File | Current | New |
|------|---------|-----|
| `send-login-verification/index.ts` | `support@doorashokaab.org` | `support@support.doorashokaab.org` |
| `send-password-reset/index.ts` | `support@doorashokaab.org` | `support@support.doorashokaab.org` |
| `send-status-notification/index.ts` | `support@doorashokaab.org` | `support@support.doorashokaab.org` |
| `notify-admin-new-incident/index.ts` | `support@doorashokaab.org` | `support@support.doorashokaab.org` |

### Implementation Steps

1. Update `supabase/functions/send-login-verification/index.ts`
   - Change line 148: `from: "Doorasho Kaab <support@support.doorashokaab.org>"`

2. Update `supabase/functions/send-password-reset/index.ts`
   - Change line 101: `from: "Doorasho Kaab <support@support.doorashokaab.org>"`

3. Update `supabase/functions/send-status-notification/index.ts`
   - Change line 94: `from: "Doorasho Kaab <support@support.doorashokaab.org>"`

4. Update `supabase/functions/notify-admin-new-incident/index.ts`
   - Change line 130: `from: "Doorasho Kaab <support@support.doorashokaab.org>"`

5. Redeploy all 4 edge functions to apply the changes

### Prerequisites
Make sure the subdomain `support.doorashokaab.org` is verified in your Resend dashboard at https://resend.com/domains with the correct DNS records (SPF, DKIM, DMARC).
