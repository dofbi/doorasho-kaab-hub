

## Fix: Dialog Forms Too Tall for Screens

### Problem
The `DialogContent` component in `src/components/ui/dialog.tsx` lacks a maximum height constraint. Dialogs with many form fields (like the "Add Team Member" dialog on the Users page with 6+ fields) overflow the viewport on smaller screens, making buttons unreachable.

### Solution
Add `max-h-[85vh]` and `overflow-y-auto` to the `DialogContent` component so all dialogs automatically scroll when their content exceeds 85% of the viewport height.

### Technical Details

**File: `src/components/ui/dialog.tsx`**

Add `max-h-[85vh] overflow-y-auto` to the `DialogContent` className, right after the existing positioning/animation classes. This is a single-line CSS change that fixes all dialogs project-wide.

No other files need to change.

