
## Rate Limiting Protection for Edge Functions

### Overview
Add rate limiting to protect vulnerable edge functions from abuse scenarios like DoS attacks, resource exhaustion, and automated attacks. This will be implemented using a database-backed approach for persistent rate limiting across serverless invocations.

### Current State Analysis

| Function | Current Protection | Risk Level |
|----------|-------------------|------------|
| `send-password-reset` | None | **High** - Can spam emails, enumerate users |
| `get-evidence-url` | None | **Medium** - Can enumerate tracking codes |
| `send-login-verification` | ✅ 1 code/minute per email | Protected |
| `verify-login-code` | ✅ 5 attempts/code, 15 attempts/15min | Protected |
| `notify-admin-new-incident` | None | **Low** - Called after incident creation |

### Implementation Approach

Create a centralized rate limiting system using a database table to track request counts per IP address and/or identifier.

#### 1. Database Table for Rate Limiting

Create a `rate_limits` table to store rate limit records:

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| identifier | text | IP address or email |
| endpoint | text | Edge function name |
| request_count | integer | Number of requests |
| window_start | timestamptz | Start of current window |
| created_at | timestamptz | Record creation time |

Unique constraint on (identifier, endpoint) to ensure one record per identifier per endpoint.

#### 2. Shared Rate Limiting Utilities

Add functions to `_shared/security.ts`:

- `checkRateLimit(identifier, endpoint, maxRequests, windowSeconds)` - Check if rate limit exceeded
- `incrementRateLimit(identifier, endpoint, windowSeconds)` - Increment counter
- `createRateLimitResponse()` - Return standardized 429 response

#### 3. Rate Limit Configuration

| Endpoint | Limit | Window | Identifier |
|----------|-------|--------|------------|
| `send-password-reset` | 5 requests | 15 minutes | IP + Email |
| `get-evidence-url` | 30 requests | 5 minutes | IP address |
| `notify-admin-new-incident` | 10 requests | 1 minute | IP address |

### Files to Create/Modify

| File | Action |
|------|--------|
| Database migration | Create `rate_limits` table with cleanup function |
| `_shared/security.ts` | Add rate limiting utility functions |
| `send-password-reset/index.ts` | Add rate limit check at entry |
| `get-evidence-url/index.ts` | Add rate limit check at entry |
| `notify-admin-new-incident/index.ts` | Add rate limit check at entry |

### Technical Details

**Rate Limiting Algorithm: Fixed Window**
- Simple and efficient for our use case
- Records are keyed by (identifier, endpoint)
- Counter resets when window expires
- Automatic cleanup of old records via scheduled function

**Identifier Strategy:**
- For password reset: Use both IP and email (combined key prevents both IP flooding and email targeting)
- For evidence URL: Use IP address (prevents tracking code enumeration)
- For notifications: Use IP address (prevents spam from single source)

**Response Behavior:**
- Return HTTP 429 with `Retry-After` header
- Include time remaining until reset in response body
- Use standardized response format from security utilities

### Database Migration SQL

```sql
-- Rate limiting table
CREATE TABLE public.rate_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  identifier TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 1,
  window_start TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT rate_limits_unique UNIQUE (identifier, endpoint)
);

-- Index for faster lookups
CREATE INDEX idx_rate_limits_lookup ON public.rate_limits (identifier, endpoint, window_start);

-- Cleanup function for old records
CREATE OR REPLACE FUNCTION cleanup_old_rate_limits()
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path TO 'public'
AS $$ DELETE FROM rate_limits WHERE window_start < now() - interval '1 hour'; $$;

-- RLS - service role only (no public access)
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;
```

### Implementation Steps

1. **Create database migration** for `rate_limits` table with cleanup function and RLS
2. **Update `_shared/security.ts`** with rate limiting helper functions
3. **Update `send-password-reset/index.ts`** to check rate limit before processing
4. **Update `get-evidence-url/index.ts`** to check rate limit before processing  
5. **Update `notify-admin-new-incident/index.ts`** to check rate limit before processing
6. **Deploy all edge functions** and test rate limiting behavior

### Security Benefits

- Prevents email spam through password reset endpoint
- Blocks tracking code enumeration attacks on evidence endpoint
- Limits notification flooding
- Minimal performance overhead (single DB query per request)
- Graceful degradation if rate limiting fails (allows request through)
