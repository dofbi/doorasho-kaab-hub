
## Stop Auto-Print on Export PDF

**Issue:** Clicking "Export PDF" in the Incident Detail page opens a preview window and immediately triggers the browser's print dialog (via `setTimeout(() => printWindow.print(), 500)` at line 1059-1061 of `src/pages/admin/IncidentDetail.tsx`).

**Change:** Remove the automatic `printWindow.print()` call so the user just sees the formatted report in the new tab. They can press Ctrl/Cmd+P themselves if they want to print/save as PDF.

### Edit
File: `src/pages/admin/IncidentDetail.tsx` (lines 1058–1061)

Remove the `setTimeout` block that calls `printWindow.print()`. The new window will still open with the full styled incident report, but no print dialog will pop up automatically.

### Optional UX touch
Add a small "Print / Save as PDF" button inside the exported HTML header so users have a one-click option without auto-triggering. (Confirm if you'd like this added.)
