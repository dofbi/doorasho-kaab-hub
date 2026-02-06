
## Trust Device Feature for Email Verification

### Overview
Add a "Trust this device" option during login verification that allows users to skip the email verification code for 30 days on recognized devices. This improves user experience while maintaining security.

### How It Works
1. After entering the verification code, users can check "Trust this device for 30 days"
2. A unique device token is generated and stored in the database linked to the user
3. On subsequent logins from the same device, the system checks for a valid trusted device token
4. If found and not expired, the user skips email verification and logs in directly

### Changes Required

#### 1. Database - New Table
Create a `trusted_devices` table to store device trust tokens:

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| user_id | uuid | Foreign key to auth.users |
| device_token_hash | text | SHA-256 hash of the device token |
| device_name | text | Browser/device identifier |
| ip_address | text | IP address when trusted |
| trusted_at | timestamptz | When device was trusted |
| expires_at | timestamptz | When trust expires (30 days) |
| last_used_at | timestamptz | Last login using this token |

#### 2. Frontend - Login Page Updates
- Add a checkbox "Trust this device for 30 days" on the verification step
- Store device token in localStorage after successful verification with trust enabled
- Send device token with credentials on login to check for trusted device
- Show option to manage trusted devices (future enhancement)

#### 3. Edge Function - send-login-verification
- Accept optional `deviceToken` parameter
- Check if device token exists and is valid for this user
- If valid trusted device: skip email verification, return session directly
- If not valid: proceed with normal verification flow

#### 4. Edge Function - verify-login-code
- Accept optional `trustDevice` boolean parameter
- If trustDevice is true after successful verification:
  - Generate a secure random device token
  - Hash and store in `trusted_devices` table
  - Return the plain token to the client for localStorage storage

### Security Considerations
- Device tokens are cryptographically random (256-bit)
- Only the hash is stored in the database (like passwords)
- Tokens expire after 30 days
- Users can revoke trusted devices (future admin panel feature)
- IP address logged for audit purposes
- Limit of 10 trusted devices per user

### Technical Details

**Device Token Format:**
- 32-byte random value, base64 encoded
- Stored in localStorage as `dk_trusted_device`

**Token Validation Flow:**
```text
Login Request
     │
     ▼
Check deviceToken in request
     │
     ├─ Token exists ──▶ Validate against trusted_devices
     │                          │
     │                    ├─ Valid ──▶ Complete login (skip 2FA)
     │                    │
     │                    └─ Invalid ──▶ Proceed with 2FA
     │
     └─ No token ──▶ Proceed with 2FA
```

### Files to Create/Modify

| File | Action |
|------|--------|
| Database migration | Create `trusted_devices` table with RLS |
| `send-login-verification/index.ts` | Add trusted device check |
| `verify-login-code/index.ts` | Add device trust creation |
| `src/pages/admin/Login.tsx` | Add trust checkbox and token handling |

### Implementation Steps

1. Create database migration for `trusted_devices` table
2. Update `send-login-verification` edge function to check for trusted devices
3. Update `verify-login-code` edge function to create trusted device records
4. Update Login.tsx to add "Trust this device" checkbox
5. Add localStorage handling for device tokens
6. Deploy edge functions and test the flow

