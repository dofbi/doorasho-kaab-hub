

# Admin Delete Incidents + Export PDF Feature

## Overview

This plan adds two key features:
1. **Delete Incident** - Allow admin users to delete incidents with confirmation dialog
2. **Export/Print PDF** - Generate a formatted PDF report for each incident that can be printed or downloaded

---

## 1. Delete Incident Feature

### Current State
- RLS policy already exists: `"Only admins can delete incidents"` with condition `is_admin(auth.uid())`
- No delete functionality is implemented in the UI

### Implementation

**File: `src/pages/admin/IncidentDetail.tsx`**

Add delete functionality:

1. **Import additional components**
   - Import `Trash2`, `Printer`, `FileDown` icons from lucide-react
   - Import `AlertDialog` components from shadcn

2. **Add delete state and handler**
   ```tsx
   const [isDeleting, setIsDeleting] = useState(false);
   const [showDeleteDialog, setShowDeleteDialog] = useState(false);
   
   const handleDeleteIncident = async () => {
     if (!incident || !isAdmin) return;
     setIsDeleting(true);
     try {
       // Delete associated evidence files from storage
       if (incident.evidence_files?.length) {
         for (const filePath of incident.evidence_files) {
           await supabase.storage.from("evidence").remove([filePath]);
         }
       }
       // Delete the incident
       await supabase.from("incidents").delete().eq("id", incident.id);
       toast({ title: "Incident Deleted", description: "..." });
       navigate("/admin/incidents");
     } catch (err) {
       toast({ title: "Delete Failed", variant: "destructive" });
     } finally {
       setIsDeleting(false);
     }
   };
   ```

3. **Add Delete button in the header** (visible only to admins)
   - Red destructive button with Trash2 icon
   - Opens an AlertDialog for confirmation
   - Shows incident tracking code in confirmation message

---

## 2. Export/Print PDF Feature

### Approach
Use the browser's native print functionality with a dedicated print-optimized view. This approach:
- Works without external dependencies
- Produces high-quality PDFs via browser's "Save as PDF" option
- Handles all content including evidence images
- Supports proper page breaks for printing

### Implementation

**File: `src/pages/admin/IncidentDetail.tsx`**

1. **Add PDF generation function**
   ```tsx
   const handlePrintPDF = () => {
     // Create a new window with print-optimized layout
     const printWindow = window.open('', '_blank');
     // Write HTML content with all incident details
     // Styled for print with proper formatting
     printWindow.document.write(`
       <html>
         <head>
           <title>Incident Report - ${incident.tracking_code}</title>
           <style>
             /* Print-optimized styles */
             body { font-family: system-ui, sans-serif; }
             .header { border-bottom: 2px solid #333; }
             .section { margin-bottom: 24px; }
             @media print { .no-print { display: none; } }
           </style>
         </head>
         <body>
           <!-- Incident report content -->
         </body>
       </html>
     `);
     printWindow.document.close();
     printWindow.print();
   };
   ```

2. **Add Export PDF and Print buttons in the header**
   - "Export PDF" button with FileDown icon - triggers print dialog
   - Positioned next to back button in header area

### PDF Content Structure

```text
INCIDENT REPORT
=====================================
Tracking Code: DK-XXXX-XXXX
Status: [Status Badge]
Generated: [Current Date/Time]

INCIDENT DETAILS
-----------------
Type: Voter Intimidation
Priority: High
Region: Banadir
City: Mogadishu
Location: [Full location text]
Date: January 15, 2025 at 10:30 AM

DESCRIPTION
-----------
[Full description text]

REPORTER INFORMATION (if not anonymous)
----------------------------------------
Name: [Reporter Name]
Phone: [Phone Number]
Email: [Email Address]

CUSTOM FIELD RESPONSES (if any)
--------------------------------
[Field Label]: [Value]
...

EVIDENCE FILES
--------------
[List of file names]
[Embedded images if applicable]

CASE MANAGEMENT
---------------
Assigned To: [Assignee Name]
Resolution: [Resolution text if resolved]

STATUS HISTORY
--------------
[Timeline of status changes]

INTERNAL NOTES
--------------
[List of internal notes with timestamps]
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/pages/admin/IncidentDetail.tsx` | Add delete functionality, PDF export/print feature, confirmation dialog |

---

## UI Changes

### Header Area (IncidentDetail.tsx)
```text
[← Back] [Tracking Code] [Status Badge]           [Export PDF] [Delete]
                                                                  ↑ Admin only
```

### Delete Confirmation Dialog
```text
┌─────────────────────────────────────────────────┐
│ Delete Incident?                                │
├─────────────────────────────────────────────────┤
│ This action cannot be undone. This will        │
│ permanently delete incident DK-XXXX-XXXX       │
│ and all associated evidence files.             │
│                                                 │
│                        [Cancel] [Delete]        │
└─────────────────────────────────────────────────┘
```

---

## Security Considerations

1. **Delete is admin-only** - RLS policy already enforces this at database level
2. **Evidence cleanup** - Associated storage files are deleted before the incident record
3. **UI restriction** - Delete button only rendered when `isAdmin === true`

---

## Technical Notes

- No external PDF library needed - uses browser's native print-to-PDF
- Evidence images are embedded in PDF using signed URLs
- Print stylesheet hides navigation and interactive elements
- Works across all modern browsers

