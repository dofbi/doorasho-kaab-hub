

## Fix Login on Custom Domain (doorashokaab.org)

### Problem
Users cannot log in when accessing the site through the custom domain `doorashokaab.org`. The edge functions are rejecting requests from this origin because it's not in the allowed CORS origins list.

### Root Cause
The security configuration file (`supabase/functions/_shared/security.ts`) only allows these origins:
- `https://doorasho-kaab-hub.lovable.app` (the Lovable published URL)
- Lovable preview domains (pattern matching)
- Lovable project domains (pattern matching)
- Localhost for development

The custom domain `doorashokaab.org` is missing from the allowed list.

### Solution
Add the custom domain to the `PRODUCTION_ORIGINS` array in the security configuration.

### Implementation

**File: `supabase/functions/_shared/security.ts`**

Update the `PRODUCTION_ORIGINS` array to include the custom domain:

```typescript
// Allowed origins for CORS - add your production domains here
const PRODUCTION_ORIGINS = [
  'https://doorasho-kaab-hub.lovable.app',
  'https://doorashokaab.org',
  'https://www.doorashokaab.org',
];
```

### Technical Details

1. **Add both root and www subdomain** - Users may access the site via either `doorashokaab.org` or `www.doorashokaab.org`, so both need to be allowed
2. **HTTPS only** - The domains are added with `https://` prefix as required for production security
3. **Automatic deployment** - Once the file is updated, all edge functions using the shared security module will be redeployed with the new configuration

### Edge Functions Affected
All edge functions that use the shared security module will benefit from this change:
- `send-login-verification` (used for login OTP)
- `verify-login-code` (used to verify OTP and complete login)
- `create-admin-user`
- `manage-user`
- `send-password-reset`
- And others

### Testing
After the fix is deployed, verify by:
1. Navigate to `https://doorashokaab.org/admin/login`
2. Enter valid credentials
3. Confirm the verification code is sent successfully
4. Complete the OTP verification to log in

