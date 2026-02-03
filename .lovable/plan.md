
# Add "Go Back Home" Button to Admin Login Page

## Overview

Add a button to the admin login page that allows users to navigate back to the public homepage.

---

## Change

Add a "Go back home" button below the login card that links to the homepage (`/`).

---

## Implementation

### File: `src/pages/admin/Login.tsx`

**1. Import the Home icon (line 3)**
```typescript
import { Mail, Lock, Loader2, Shield, Home } from "lucide-react";
```

**2. Add the button after the login card (after line 174)**

Insert a "Go back home" button below the card, centered and styled as a ghost/link button:

```tsx
{/* Go back home link */}
<div className="text-center mt-4">
  <Link to="/">
    <Button variant="ghost" className="gap-2">
      <Home className="h-4 w-4" />
      Go back home
    </Button>
  </Link>
</div>
```

---

## Result

The admin login page will have a clearly visible "Go back home" button below the login form, allowing visitors who land on the admin login page to easily navigate back to the public website.

---

## Visual Placement

```text
┌─────────────────────────────┐
│         [Logo]              │
│       Admin Portal          │
│   Sign in to access...      │
│                             │
│   Email: [____________]     │
│   Password: [__________]    │
│              Forgot password?│
│                             │
│      [ Sign In ]            │
│                             │
│   Contact your admin...     │
└─────────────────────────────┘

       🏠 Go back home         ← New button
```
