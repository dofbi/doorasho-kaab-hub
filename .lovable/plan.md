
The user is on `/admin/notifications` and selected the admin header. They want a quick way to jump from the admin panel to the public-facing site.

## Plan: Add "View Public Site" button to Admin Header

**File:** `src/components/admin/AdminLayout.tsx` (header area, around line 228)

**Change:** Add a new button in the header (next to the existing notification bell / user menu) labeled "View Site" with an external-link icon. Clicking it opens the public homepage (`/`) in a new browser tab.

```tsx
<Button
  variant="outline"
  size="sm"
  onClick={() => window.open('/', '_blank')}
>
  <ExternalLink className="h-4 w-4 mr-2" />
  View Site
</Button>
```

- Icon: `ExternalLink` from `lucide-react` (already used elsewhere in admin)
- Opens in new tab so the admin session stays intact
- Placed on the left side of the header action group so it's easy to spot on both desktop and mobile (icon-only on small screens)

**Responsive behavior:** On mobile (<640px), hide the "View Site" label and show icon only to save space.

No other files need changes.
