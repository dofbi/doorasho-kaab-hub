

# Add Administrative Region Field to Incident Form

## Overview

Add a new intermediate administrative level called **"Region"** (e.g., Nugaal, Bari, Mudug) between the current Federal State and District fields. This follows Somalia's actual administrative hierarchy:

```text
Federal State (Puntland, Somaliland, etc.)
    └── Region (Nugaal, Bari, Mudug, etc.)
        └── District (Garowe, Bosaso, etc.)
```

---

## Current vs New Structure

| Current | New |
|---------|-----|
| State (called "region" in code) | Federal State (rename label) |
| District | **Region (NEW)** |
| - | District (filtered by Region) |

---

## Implementation Steps

### Step 1: Rename Current Field Labels

Update the current "region" field label from "State" to "Federal State" to clarify its role:

**Files**: Translation files + form builder if needed

```text
Current: "State" / "Region/State"
New: "Federal State"
```

### Step 2: Add Regions Data Structure

Create a mapping of administrative regions by federal state in `SystemFieldRenderer.tsx`:

```text
regionsByFederalState = {
  puntland: ["nugaal", "bari", "mudug_north", "karkar", "sool_puntland", "sanaag_puntland"],
  somaliland: ["awdal", "maroodi_jeex", "togdheer", "sanaag", "sool", "sahil"],
  galmudug: ["mudug_south", "galgaduud"],
  hirshabelle: ["hiraan", "middle_shabelle"],
  south_west: ["bay", "bakool", "lower_shabelle"],
  jubaland: ["gedo", "middle_jubba", "lower_jubba"],
  banadir: ["banadir"],
  other: ["other"]
}
```

### Step 3: Update Districts Mapping

Restructure `districtsByRegion` to map districts by administrative region (not federal state):

```text
districtsByAdminRegion = {
  nugaal: ["garowe", "burtinle", "eyl", "dangorayo"],
  bari: ["bosaso", "qardho", "iskushuban", "bandarbayla", "calula"],
  mudug_north: ["galkayo_north", "galdogob", "jariban"],
  // ... etc for all ~18 regions
}
```

### Step 4: Add New System Field Case

Add a new `case "admin_region"` in `SystemFieldRenderer.tsx`:

```tsx
case "admin_region":
  const selectedFederalState = formData.region as string;
  const availableAdminRegions = selectedFederalState 
    ? regionsByFederalState[selectedFederalState] || [] 
    : [];
  
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {!selectedFederalState ? (
        <p className="text-sm text-muted-foreground">
          {t('report.form.selectFederalStateFirst')}
        </p>
      ) : (
        <Select
          value={formData.adminRegion || ""}
          onValueChange={(value) => setFormData({ 
            ...formData, 
            adminRegion: value, 
            district: "" // Reset district when region changes
          })}
        >
          <SelectTrigger>
            <SelectValue placeholder={t('report.form.selectAdminRegion')} />
          </SelectTrigger>
          <SelectContent>
            {availableAdminRegions.map((region) => (
              <SelectItem key={region} value={region}>
                {t(`report.adminRegions.${region}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
```

### Step 5: Update District Field Logic

Modify the district case to filter by `adminRegion` instead of `region`:

```tsx
case "district":
  const selectedAdminRegion = formData.adminRegion as string;
  const availableDistricts = selectedAdminRegion 
    ? districtsByAdminRegion[selectedAdminRegion] || [] 
    : [];
  
  // Show "select region first" if no admin region selected
```

### Step 6: Update Form State

Add `adminRegion` to the form state in `Report.tsx`:

```tsx
const [formData, setFormData] = useState({
  // ... existing fields
  region: "",        // Federal State
  adminRegion: "",   // NEW: Administrative Region
  district: "",
});
```

### Step 7: Add Database Column (Optional)

If you want to store the admin region separately:

```sql
ALTER TABLE incidents ADD COLUMN admin_region text;
```

Or store it in the existing dynamic form responses system.

### Step 8: Add Translation Keys

**English (en.json)**:
```json
"adminRegions": {
  "nugaal": "Nugaal",
  "bari": "Bari",
  "mudug": "Mudug",
  "karkar": "Karkar",
  "sool": "Sool",
  "sanaag": "Sanaag",
  "awdal": "Awdal",
  "maroodi_jeex": "Maroodi Jeex (Woqooyi Galbeed)",
  "togdheer": "Togdheer",
  "sahil": "Sahil",
  "galgaduud": "Galgaduud",
  "hiraan": "Hiraan",
  "middle_shabelle": "Middle Shabelle",
  "bay": "Bay",
  "bakool": "Bakool",
  "lower_shabelle": "Lower Shabelle",
  "gedo": "Gedo",
  "middle_jubba": "Middle Jubba",
  "lower_jubba": "Lower Jubba",
  "banadir": "Banadir",
  "other": "Other"
},
"form": {
  "selectFederalStateFirst": "Please select a federal state first",
  "selectAdminRegion": "Select region"
}
```

### Step 9: Add System Field to Database

Insert a new system field record in `incident_form_fields`:

```sql
INSERT INTO incident_form_fields (
  field_type, label, label_so, is_system_field, 
  system_field_key, is_active, sort_order
) VALUES (
  'select', 'Region', 'Gobol', true, 
  'admin_region', true, [after federal state]
);
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/report/SystemFieldRenderer.tsx` | Add `regionsByFederalState` mapping, add `admin_region` case, update district filtering |
| `src/pages/Report.tsx` | Add `adminRegion` to form state, handle cascading resets |
| `src/i18n/translations/en.json` | Add ~20 admin region translations + form labels |
| `src/i18n/translations/so.json` | Add Somali translations for regions |
| Database | Insert new system field record, optionally add column |

---

## Cascading Flow

```text
User selects Federal State: "Puntland"
  ↓
Region dropdown shows: Nugaal, Bari, Mudug (North), Karkar, etc.
  ↓
User selects Region: "Nugaal"
  ↓
District dropdown shows: Garowe, Burtinle, Eyl, Dangorayo
```

---

## Result

- Three-level location hierarchy matching Somalia's actual administrative structure
- Cascading dropdowns: Federal State → Region → District
- Better data granularity for incident reporting and analysis
- Region field resets when state changes, district resets when region changes

