

# Add City and Priority Fields to Incident Form

## Overview

This implementation adds two missing system fields to the incident reporting form:

| Field | Database Column | Form Field Record | Status |
|-------|-----------------|-------------------|--------|
| **Priority** | Exists (`priority text DEFAULT 'medium'`) | Missing | Needs form field + renderer |
| **City** | Missing | Missing | Needs column + form field + renderer |

---

## Implementation Steps

### 1. Database Migration

Add the `city` column to the `incidents` table and update the `incidents_public` view to include it:

```sql
-- Add city column to incidents table
ALTER TABLE public.incidents
ADD COLUMN city text;

-- Recreate the public view to include city
DROP VIEW IF EXISTS public.incidents_public;

CREATE VIEW public.incidents_public AS
SELECT 
  id, tracking_code, incident_type, title, description,
  location, city, region, latitude, longitude,
  incident_date, incident_time, status, resolution,
  evidence_files, is_anonymous, created_at, updated_at
FROM public.incidents;

GRANT SELECT ON public.incidents_public TO anon, authenticated;
```

### 2. Insert System Field Records

Add form field entries for both priority and city to `incident_form_fields`:

```sql
-- Priority field (sort_order 2, after incident_type)
INSERT INTO incident_form_fields (
  field_type, label, label_so, is_required, is_active, 
  sort_order, is_system_field, system_field_key, options
) VALUES (
  'select', 'Priority', 'Mudnaanta', false, true,
  2, true, 'priority',
  '[
    {"value": "low", "label": "Low", "label_so": "Hoose"},
    {"value": "medium", "label": "Medium", "label_so": "Dhexe"},
    {"value": "high", "label": "High", "label_so": "Sare"},
    {"value": "critical", "label": "Critical", "label_so": "Aad u degdeg ah"}
  ]'::jsonb
);

-- City field (sort_order 4, after region/state)
INSERT INTO incident_form_fields (
  field_type, label, label_so, placeholder, placeholder_so,
  is_required, is_active, sort_order, is_system_field, system_field_key
) VALUES (
  'text', 'City', 'Magaalada', 'e.g. Mogadishu, Garoowe', 'Tusaale: Muqdisho, Garoowe',
  false, true, 4, true, 'city'
);
```

### 3. Update SystemFieldRenderer.tsx

Add handlers for both new system fields:

**Priority field** - Select dropdown with 4 priority levels:
```typescript
case "priority":
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Select
        value={(formData.priority as string) || ""}
        onValueChange={(value) => setFormData({ ...formData, priority: value })}
      >
        <SelectTrigger>
          <SelectValue placeholder={t('report.form.selectPriority')} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="low">{t('report.priority.low')}</SelectItem>
          <SelectItem value="medium">{t('report.priority.medium')}</SelectItem>
          <SelectItem value="high">{t('report.priority.high')}</SelectItem>
          <SelectItem value="critical">{t('report.priority.critical')}</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
```

**City field** - Text input:
```typescript
case "city":
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input
        type="text"
        placeholder={t('report.form.cityPlaceholder')}
        value={(formData.city as string) || ""}
        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
        maxLength={100}
      />
    </div>
  );
```

### 4. Update Report.tsx

**Form state** - Add city and priority to initial state:
```typescript
const [formData, setFormData] = useState<Record<string, unknown>>({
  incidentType: "",
  priority: "",      // Add
  city: "",          // Add
  region: "",
  location: "",
  // ... rest unchanged
});
```

**Insert statement** - Include new fields:
```typescript
const { error } = await supabase
  .from("incidents")
  .insert({
    // ... existing fields
    city: (formData.city as string) || null,
    priority: (formData.priority as string) || null,
  });
```

**Reset function** - Clear new fields:
```typescript
const resetForm = () => {
  setFormData({
    // ... existing fields
    priority: "",
    city: "",
  });
};
```

### 5. Add Translations

**English (en.json):**
```json
{
  "report": {
    "form": {
      "selectPriority": "Select priority level",
      "cityPlaceholder": "e.g. Mogadishu, Garoowe"
    },
    "priority": {
      "low": "Low",
      "medium": "Medium",
      "high": "High",
      "critical": "Critical"
    }
  }
}
```

**Somali (so.json):**
```json
{
  "report": {
    "form": {
      "selectPriority": "Dooro heerka mudnaanta",
      "cityPlaceholder": "Tusaale: Muqdisho, Garoowe"
    },
    "priority": {
      "low": "Hoose",
      "medium": "Dhexe",
      "high": "Sare",
      "critical": "Aad u degdeg ah"
    }
  }
}
```

---

## Updated Form Field Order

| Order | Field | System Key | Type |
|-------|-------|------------|------|
| 1 | Incident Type | `incident_type` | System |
| 2 | **Priority** | `priority` | System (new) |
| 3 | State | `region` | System |
| 4 | **City** | `city` | System (new) |
| 6 | Location/Address | `location` | System |
| 7 | GPS Location | `gps_coordinates` | System |
| 8 | Incident Date | `incident_date` | System |
| 9 | Incident Time | `incident_time` | System |
| 10 | Description | `description` | System |
| 11 | Evidence/Photos | `evidence_files` | System |
| 13 | Submit Anonymously | `is_anonymous` | System |
| 14-16 | Reporter fields | `reporter_*` | System |

---

## Files to Modify

| File | Change |
|------|--------|
| Database Migration | Add `city` column, recreate `incidents_public` view |
| Database Insert | Add priority and city system field records |
| `src/components/report/SystemFieldRenderer.tsx` | Add `priority` and `city` case handlers |
| `src/pages/Report.tsx` | Add fields to state, insert, and reset |
| `src/i18n/translations/en.json` | Add priority and city translations |
| `src/i18n/translations/so.json` | Add priority and city translations |

---

## Testing Steps

1. Open `/report` page
2. Verify Priority dropdown appears after Incident Type
3. Verify City text input appears after State/Region
4. Fill out form with priority and city values
5. Submit incident
6. Verify values stored in `incidents` table
7. Check `/track` page shows city (via `incidents_public` view)
8. Test both English and Somali translations

