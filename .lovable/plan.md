

# Make GPS Location Field Required

## Overview

This change will make the GPS Location field mandatory in the incident reporting form. Users will need to capture their GPS location before submitting a report.

---

## Implementation Steps

### 1. Database Update

Update the `incident_form_fields` table to mark GPS as required:

```sql
UPDATE incident_form_fields
SET is_required = true
WHERE system_field_key = 'gps_coordinates';
```

### 2. Add Validation Logic

In `src/pages/Report.tsx`, add GPS validation in the `validateCurrentStep` function:

```typescript
if (key === "gps_coordinates" && !coordinates) {
  newErrors.gps_coordinates = t('report.validation.gpsRequired');
}
```

### 3. Update GPS Field UI

In `src/components/report/SystemFieldRenderer.tsx`, update the GPS field to show:
- Required indicator (*) on the label
- Error message when validation fails

```typescript
case "gps_coordinates":
  return (
    <div className="space-y-2">
      <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
        {label}
      </Label>
      {/* ... existing GPS UI ... */}
      {errors.gps_coordinates && (
        <p className="text-sm text-destructive">{errors.gps_coordinates}</p>
      )}
    </div>
  );
```

### 4. Add Translations

**English (en.json):**
```json
"gpsRequired": "GPS location is required. Please use the button to capture your location."
```

**Somali (so.json):**
```json
"gpsRequired": "Goobta GPS waa loo baahan yahay. Fadlan isticmaal batoonka si aad u qabato goobta."
```

---

## Files to Modify

| File | Change |
|------|--------|
| Database Update | Set `is_required = true` for `gps_coordinates` |
| `src/pages/Report.tsx` | Add GPS validation check |
| `src/components/report/SystemFieldRenderer.tsx` | Add required indicator and error display |
| `src/i18n/translations/en.json` | Add `gpsRequired` message |
| `src/i18n/translations/so.json` | Add `gpsRequired` message |

---

## User Experience

After this change:
- The GPS Location label will show a red asterisk (*)
- If the user tries to proceed without capturing their location, an error message will appear
- The error will clear once the user clicks "Use Current Location" and grants permission

