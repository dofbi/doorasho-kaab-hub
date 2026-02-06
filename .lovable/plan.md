
## Rate Limiting Protection for Edge Functions

### Status: ✅ IMPLEMENTED

Rate limiting has been successfully implemented for the following edge functions:

| Endpoint | Limit | Window | Identifier | Status |
|----------|-------|--------|------------|--------|
| `send-password-reset` | 5 requests | 15 minutes | IP + Email | ✅ Done |
| `get-evidence-url` | 30 requests | 5 minutes | IP address | ✅ Done |
| `notify-admin-new-incident` | 10 requests | 1 minute | IP address | ✅ Done |

### Implementation Details

1. **Database Table**: Created `rate_limits` table with RLS (service role only access)
2. **Shared Utilities**: Added to `_shared/security.ts`:
   - `checkRateLimit()` - Check if rate limit exceeded
   - `incrementRateLimit()` - Increment counter
   - `createRateLimitResponse()` - Return 429 with Retry-After header
   - `getClientIP()` - Extract client IP from proxy headers
3. **Algorithm**: Fixed window rate limiting with database persistence
4. **Graceful Degradation**: If rate limiting fails, requests are allowed through

### Security Benefits

- Prevents email spam through password reset endpoint
- Blocks tracking code enumeration attacks on evidence endpoint
- Limits notification flooding
- Minimal performance overhead (single DB query per request)
