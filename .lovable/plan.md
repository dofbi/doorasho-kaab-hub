
# Email Verification Code on Every Login

## Overview

Implement a two-step login process where users first enter their credentials, then receive a 6-digit verification code via email that they must enter to complete the login. This provides an additional security layer without requiring users to set up an authenticator app.

---

## Authentication Flow

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                           LOGIN FLOW                                     │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Step 1: Credentials                    Step 2: Email Verification       │
│  ┌─────────────────────────┐           ┌─────────────────────────┐      │
│  │                         │           │                         │      │
│  │  Email: [___________]   │           │   Enter the 6-digit     │      │
│  │                         │  ───────► │   code sent to your     │      │
│  │  Password: [_________]  │           │   email                 │      │
│  │                         │           │                         │      │
│  │     [Continue]          │           │   [  ][  ][  ][  ][  ][  ]   │      │
│  │                         │           │                         │      │
│  └─────────────────────────┘           │   [Verify]  [Resend]    │      │
│                                        │                         │      │
│  - Validates credentials               └─────────────────────────┘      │
│  - Sends verification email                                              │
│  - Does NOT complete login yet         - Verifies code                  │
│                                        - Completes login on success     │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Implementation Components

### 1. Database: Verification Codes Table

Create a new table to store temporary verification codes:

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| user_id | uuid | Reference to auth user |
| email | text | User's email address |
| code | text | 6-digit verification code (hashed) |
| created_at | timestamp | When code was generated |
| expires_at | timestamp | Expiration (5 minutes) |
| attempts | integer | Failed attempt counter (max 5) |
| used | boolean | Whether code has been used |

### 2. Edge Function: `send-login-verification`

New edge function to:
- Validate user credentials (email/password)
- Generate a 6-digit random code
- Hash and store the code in the database
- Send the code via email using Resend
- Return success without completing the login

### 3. Edge Function: `verify-login-code`

New edge function to:
- Validate the verification code
- Check expiration and attempt limits
- Sign in the user using service role
- Return a session token on success

### 4. Updated Login Page

Modify `Login.tsx` to support two-step flow:
- Step 1: Email and password form
- Step 2: OTP input form with timer and resend option
- Use existing `InputOTP` component for code entry

---

## Files to Create/Modify

| File | Action | Description |
|------|--------|-------------|
| `supabase/functions/send-login-verification/index.ts` | Create | Send verification code to email |
| `supabase/functions/verify-login-code/index.ts` | Create | Verify code and complete login |
| `src/pages/admin/Login.tsx` | Modify | Add two-step verification UI |
| `supabase/config.toml` | Modify | Add new function configurations |
| **Database Migration** | Create | Add `login_verification_codes` table |

---

## Technical Details

### Code Generation and Storage

```text
1. Generate 6-digit random code (100000-999999)
2. Hash code with SHA-256 before storing
3. Set expiration to 5 minutes from creation
4. Store with user_id, email, hashed code, expiration
```

### Security Measures

- Codes expire after 5 minutes
- Maximum 5 verification attempts per code
- Codes are hashed in the database
- Rate limiting: 1 code per email per minute
- Old unused codes are invalidated when new code is sent
- Account lockout after 5 failed codes in 15 minutes

### Email Template

```text
Subject: Your Doorasho Kaab Login Code

Your verification code is: 123456

This code will expire in 5 minutes.
If you didn't request this code, please ignore this email.
```

---

## Database Schema

```text
Table: login_verification_codes
├── id (uuid, primary key)
├── user_id (uuid, not null)
├── email (text, not null)
├── code_hash (text, not null)
├── created_at (timestamptz, default now())
├── expires_at (timestamptz, not null)
├── attempts (integer, default 0)
├── used (boolean, default false)
└── RLS: Service role only (edge functions access via service key)
```

---

## User Experience

1. User enters email and password, clicks "Continue"
2. If credentials valid, verification code is emailed
3. User sees OTP input screen with:
   - 6 input boxes for the code
   - Countdown timer showing time remaining
   - "Resend Code" button (disabled for 60 seconds)
   - "Back" button to return to credentials form
4. User enters code and clicks "Verify"
5. On success, user is logged in and redirected

---

## Edge Cases Handled

- Invalid credentials: Show error, don't send code
- Code expired: Show expiration message, allow resend
- Too many attempts: Lock out for 15 minutes
- Email delivery failure: Show retry option
- Browser refresh: User must restart flow
- Inactive account: Reject at credentials step
