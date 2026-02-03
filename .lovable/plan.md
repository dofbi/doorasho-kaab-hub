
# Add More Details to Admin Notification Email

## Overview

Enhance the admin notification email to include incident date, time, priority level, city, and district information for more comprehensive alerts.

---

## Current State

The notification currently includes:
- Tracking code
- Incident type
- Title
- Location
- Region
- Submission timestamp

**Missing details that are already captured in the form:**
- Incident date
- Incident time
- Priority level
- City
- District

---

## Implementation Steps

### Step 1: Update Report.tsx to Send Additional Fields

Modify the fetch call (lines 264-278) to include the new fields:

```typescript
fetch(
  "https://xclymrsgvnenmdndratd.supabase.co/functions/v1/notify-admin-new-incident",
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      incidentId: incidentId,
      trackingCode: code,
      incidentTitle: title,
      incidentType: formData.incidentType,
      location: formData.location,
      region: formData.region || null,
      city: formData.city || null,           // NEW
      district: formData.district || null,   // NEW
      priority: formData.priority || null,   // NEW
      incidentDate: formData.date || null,   // NEW
      incidentTime: formData.time || null,   // NEW
    }),
  }
).catch(err => console.error("Admin notification failed:", err));
```

### Step 2: Update Edge Function Interface

Extend the `NotificationRequest` interface:

```typescript
interface NotificationRequest {
  incidentId: string;
  trackingCode: string;
  incidentTitle: string;
  incidentType: string;
  location: string;
  region?: string;
  city?: string;         // NEW
  district?: string;     // NEW
  priority?: string;     // NEW
  incidentDate?: string; // NEW
  incidentTime?: string; // NEW
}
```

### Step 3: Add Priority Labels Mapping

Add a mapping for priority display labels:

```typescript
const priorityLabels: Record<string, { label: string; color: string }> = {
  low: { label: "Low", color: "#22c55e" },
  medium: { label: "Medium", color: "#f59e0b" },
  high: { label: "High", color: "#ef4444" },
  critical: { label: "Critical", color: "#dc2626" },
};
```

### Step 4: Update Email Template

Add the new fields to the HTML email body with conditional rendering:

```html
<!-- After Region row -->
${city ? `<p style="margin: 0 0 10px 0;"><strong>City:</strong> ${escapeHtml(city)}</p>` : ''}
${district ? `<p style="margin: 0 0 10px 0;"><strong>District:</strong> ${escapeHtml(district)}</p>` : ''}

<!-- Priority with color badge -->
${priority ? `<p style="margin: 0 0 10px 0;">
  <strong>Priority:</strong> 
  <span style="background: ${priorityLabels[priority]?.color || '#6b7280'}; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px;">
    ${escapeHtml(priorityLabels[priority]?.label || priority)}
  </span>
</p>` : ''}

<!-- Date and Time -->
${incidentDate || incidentTime ? `<p style="margin: 0 0 10px 0;">
  <strong>Incident Date/Time:</strong> 
  ${incidentDate ? escapeHtml(incidentDate) : ''} ${incidentTime ? `at ${escapeHtml(incidentTime)}` : ''}
</p>` : ''}
```

---

## Updated Email Preview

The enhanced email will now show:

| Field | Example |
|-------|---------|
| Tracking Code | DK-ABC1-XY23 |
| Type | Voter Intimidation |
| Title | Voter Intimidation - Main Street... |
| Location | Main Street Polling Station |
| Region | Banadir |
| City | Mogadishu |
| District | Hodan |
| **Priority** | 🔴 High (with color badge) |
| **Incident Date/Time** | 2026-02-03 at 14:30 |
| Submitted | Feb 3, 2026, 2:35 PM |

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/pages/Report.tsx` | Add `city`, `district`, `priority`, `incidentDate`, `incidentTime` to the fetch body |
| `supabase/functions/notify-admin-new-incident/index.ts` | Update interface, add priority labels, enhance email template |
