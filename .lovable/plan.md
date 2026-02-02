

# Update Location Fields in Incident Form

## Overview

Restructure the incident form location fields to better reflect Somali administrative divisions:
- **Federal State/Region**: Dropdown for federal member states (existing data)
- **Region**: New text input field (replacing the district dropdown)
- Update labels and display in incident details page

---

## Current vs New Structure

```text
CURRENT:                         NEW:
┌─────────────────────────┐     ┌─────────────────────────┐
│ Region (dropdown)       │ --> │ Federal State/Region    │
│ (Banadir, Puntland...)  │     │ (dropdown - same data)  │
├─────────────────────────┤     ├─────────────────────────┤
│ District (dropdown)     │ --> │ Region (text input)     │
│ (District 1, 2, 3...)   │     │ (like City field)       │
├─────────────────────────┤     ├─────────────────────────┤
│ City (text input)       │     │ City (text input)       │
│ Location (text input)   │     │ Location (text input)   │
└─────────────────────────┘     └─────────────────────────┘
```

---

## Implementation Steps

### Step 1: Update Translation Files

**English (en.json)**
- Rename `report.regions` section label references to "Federal State/Region"
- Add new translation keys for the text-input "Region" field
- Update existing translations

Changes:
```json
"report": {
  "form": {
    "selectFederalState": "Select a federal state/region",
    "regionPlaceholder": "e.g. Awdal, Mudug, Lower Juba"
  }
}
```

**Somali (so.json)**
- Similar updates with Somali translations:
  - `selectFederalState`: "Dooro dowlad goboleed"
  - `regionPlaceholder`: "Tusaale: Awdal, Mudug, Jubbada Hoose"

### Step 2: Update SystemFieldRenderer.tsx

**Case "region"** (lines 259-284):
- Keep the same dropdown functionality
- Update label reference to use "Federal State/Region"
- Update placeholder to use new translation key

**Case "district"** (lines 286-311):
- Convert from Select dropdown to Input text field (like the City field)
- Update the data key from `formData.district` to `formData.region_text` or keep as `district` in data but rename label to "Region"
- Remove the `districtValues` array since it's no longer needed

Code change for district case:
```tsx
case "district":
  return (
    <div className="space-y-2">
      <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
        {label}
      </Label>
      <Input
        type="text"
        placeholder={placeholder || t('report.form.regionPlaceholder')}
        value={(formData.district as string) || ""}
        onChange={(e) => setFormData({ ...formData, district: e.target.value })}
        maxLength={100}
      />
      {errors.district && (
        <p className="text-sm text-destructive">{errors.district}</p>
      )}
    </div>
  );
```

### Step 3: Update Incident Detail Page

**IncidentDetail.tsx** (lines 990-995):
- Update the label from "Region" to "Federal State/Region"
- Add a new row for "Region" displaying the district value (text)

Update the grid section:
```tsx
<div>
  <p className="text-xs text-muted-foreground mb-1">Federal State/Region</p>
  <p className="text-sm font-medium text-foreground capitalize">
    {incident.region?.replace("_", " ") || "Not specified"}
  </p>
</div>
<div>
  <p className="text-xs text-muted-foreground mb-1">Region</p>
  <p className="text-sm font-medium text-foreground">
    {incident.district || "Not specified"}
  </p>
</div>
<div>
  <p className="text-xs text-muted-foreground mb-1">City</p>
  <p className="text-sm font-medium text-foreground">
    {incident.city || "Not specified"}
  </p>
</div>
```

### Step 4: Update PDF Export

Update the PDF export template in IncidentDetail.tsx (around line 821-827) to match the new field labels:
```html
<div class="grid-item">
  <strong>Federal State/Region</strong>
  ${incident.region?.replace("_", " ") || "Not specified"}
</div>
<div class="grid-item">
  <strong>Region</strong>
  ${incident.district || "Not specified"}
</div>
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/i18n/translations/en.json` | Update labels, add new placeholder keys |
| `src/i18n/translations/so.json` | Update labels, add Somali translations |
| `src/components/report/SystemFieldRenderer.tsx` | Convert district from dropdown to text input, update region label |
| `src/pages/admin/IncidentDetail.tsx` | Update display labels for Federal State/Region and Region |

---

## Result

After implementation:
- Form shows "Federal State/Region" dropdown (Banadir, Puntland, etc.)
- Form shows "Region" as a free text input field
- Form continues to show "City" and "Location" text inputs
- Incident details page displays: Federal State/Region, Region, City, Location
- PDF export reflects the same updated field labels

