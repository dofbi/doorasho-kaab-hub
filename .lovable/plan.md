
# Add Copy Button for Tracking Code on Report Success Screen

## Overview

Add a "Copy" button next to the tracking code on the report success screen, allowing users to easily copy their tracking code to clipboard with one click. This improves user experience since they need to save this code to track their case status.

---

## Changes Required

### 1. Update Report.tsx - Add Copy Functionality

Add a copy button with visual feedback (checkmark icon when copied) next to the tracking code display.

**Changes:**
- Import `Copy` and `Check` icons from lucide-react
- Add `useState` for tracking copy state
- Create a `copyTrackingCode` function using `navigator.clipboard.writeText()`
- Add a copy button in the success screen that shows a checkmark briefly after copying
- Show toast notification on successful copy

### 2. Add Translation Strings

Add new translation keys for the copy functionality in both English and Somali.

**New keys:**
- `report.success.copyCode`: Button label
- `report.success.codeCopied`: Toast message on success

---

## Implementation Details

### Report.tsx Success Screen Update

```text
Current:
┌─────────────────────────────────────┐
│        Your Tracking Code           │
│         DK-XXXX-XXXX                │
│   Save this code to track...        │
└─────────────────────────────────────┘

After:
┌─────────────────────────────────────┐
│        Your Tracking Code           │
│    DK-XXXX-XXXX  [Copy Button]      │
│   Save this code to track...        │
└─────────────────────────────────────┘
```

The copy button will:
- Show a `Copy` icon by default
- Change to a `Check` icon for 2 seconds after clicking
- Display a toast notification confirming the copy

---

## Files to Modify

| File | Change |
|------|--------|
| `src/pages/Report.tsx` | Add copy button with clipboard functionality |
| `src/i18n/translations/en.json` | Add copy-related translation strings |
| `src/i18n/translations/so.json` | Add Somali translations for copy strings |

---

## Technical Notes

- Uses `navigator.clipboard.writeText()` API (standard browser API)
- Uses existing `useToast` hook for feedback
- Follows existing pattern from `ArticleDetail.tsx` and `Users.tsx`
- Uses existing icons from lucide-react (Copy, Check)
