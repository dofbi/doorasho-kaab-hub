
# Update Polling Stations Form Fields

## Overview

Modify the Polling Stations admin form to:
1. Convert the "Region" dropdown to a text input field
2. Add a new "City" text input field next to Region
3. Replace the separate Latitude/Longitude fields with a GPS location button (similar to the incident report form)

---

## Current vs New Structure

```text
CURRENT FORM:                          NEW FORM:
┌──────────────────────────────────┐   ┌──────────────────────────────────┐
│ Station Name                     │   │ Station Name                     │
├──────────────────────────────────┤   ├──────────────────────────────────┤
│ Address                          │   │ Address                          │
├────────────────┬─────────────────┤   ├────────────────┬─────────────────┤
│ Region         │ Capacity        │   │ Region         │ City            │
│ (dropdown)     │ (dropdown)      │   │ (text input)   │ (text input)    │
├────────────────┼─────────────────┤   ├────────────────┴─────────────────┤
│ Hours          │ Phone           │   │ GPS Location Button              │
├────────────────┼─────────────────┤   │ (captures lat/long or shows      │
│ Latitude       │ Longitude       │   │  success with coordinates)       │
│ (number input) │ (number input)  │   ├────────────────┬─────────────────┤
└────────────────┴─────────────────┘   │ Capacity       │ Hours           │
                                       ├────────────────┼─────────────────┤
                                       │ Phone          │ Active Status   │
                                       └────────────────┴─────────────────┘
```

---

## Implementation Steps

### Step 1: Add City Column to Database

Create a migration to add the `city` column to the `polling_stations` table:

```sql
ALTER TABLE public.polling_stations 
ADD COLUMN IF NOT EXISTS city text;
```

### Step 2: Update TypeScript Types

Update `src/integrations/supabase/types.ts` to include the new `city` field in the `polling_stations` type definitions.

### Step 3: Update PollingStations.tsx

**3.1 Add GPS-related imports:**
```tsx
import { Navigation, MapPinned } from "lucide-react";
```

**3.2 Update the PollingStation interface (line 66-78):**
Add `city` field:
```tsx
interface PollingStation {
  // ... existing fields
  city: string | null;  // Add this
}
```

**3.3 Update defaultFormData (lines 83-93):**
Add `city` field:
```tsx
const defaultFormData = {
  // ... existing fields
  city: "",  // Add this
};
```

**3.4 Add GPS state variables:**
Add state for managing GPS capture:
```tsx
const [isGettingLocation, setIsGettingLocation] = useState(false);
const [locationError, setLocationError] = useState<string | null>(null);
```

**3.5 Add GPS handler function:**
Add a function to capture current location (similar to SystemFieldRenderer):
```tsx
const handleGetLocation = () => {
  if (!navigator.geolocation) {
    setLocationError("Geolocation is not supported");
    return;
  }
  setIsGettingLocation(true);
  setLocationError(null);
  navigator.geolocation.getCurrentPosition(
    (position) => {
      setFormData({
        ...formData,
        latitude: position.coords.latitude.toString(),
        longitude: position.coords.longitude.toString(),
      });
      setIsGettingLocation(false);
      toast({ title: "Location Captured", description: "GPS coordinates saved." });
    },
    (error) => {
      setIsGettingLocation(false);
      setLocationError(error.message);
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
  );
};

const clearLocation = () => {
  setFormData({ ...formData, latitude: "", longitude: "" });
  setLocationError(null);
};
```

**3.6 Update form fields in the dialog (lines 516-602):**

Replace the Region/Capacity row with Region/City text inputs:
```tsx
<div className="grid grid-cols-2 gap-4">
  <div className="grid gap-2">
    <Label htmlFor="region">Region</Label>
    <Input
      id="region"
      value={formData.region}
      onChange={(e) => setFormData({ ...formData, region: e.target.value })}
      placeholder="e.g. Banadir, Puntland"
    />
  </div>
  <div className="grid gap-2">
    <Label htmlFor="city">City</Label>
    <Input
      id="city"
      value={formData.city}
      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
      placeholder="e.g. Mogadishu, Garowe"
    />
  </div>
</div>
```

Replace the Latitude/Longitude inputs with a GPS location button:
```tsx
<div className="grid gap-2">
  <Label>GPS Location</Label>
  {formData.latitude && formData.longitude ? (
    <div className="flex items-center gap-2 p-3 rounded-lg bg-success/10 border border-success/20">
      <MapPinned className="h-4 w-4 text-success shrink-0" />
      <div className="flex-1 text-sm">
        <p className="font-medium text-success">Location Captured</p>
        <p className="text-muted-foreground text-xs">
          {formData.latitude}, {formData.longitude}
        </p>
      </div>
      <Button type="button" variant="ghost" size="sm" onClick={clearLocation}>
        <X className="h-4 w-4" />
      </Button>
    </div>
  ) : (
    <div className="space-y-2">
      <Button type="button" variant="outline" onClick={handleGetLocation} disabled={isGettingLocation}>
        {isGettingLocation ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Getting location...
          </>
        ) : (
          <>
            <Navigation className="h-4 w-4 mr-2" />
            Use Current Location
          </>
        )}
      </Button>
      {locationError && <p className="text-sm text-destructive">{locationError}</p>}
    </div>
  )}
</div>
```

Move Capacity dropdown to be with Hours/Phone.

**3.7 Update handleOpenEdit (lines 239-253):**
Include city field when editing:
```tsx
city: station.city || "",
```

**3.8 Update saveMutation payload (lines 118-131):**
Include city in the save payload:
```tsx
city: data.city || null,
```

**3.9 Update table and CSV export:**
- Add City column to the table display
- Update CSV export to include city field

---

## Files to Modify

| File | Changes |
|------|---------|
| `supabase/migrations/[timestamp].sql` | Add `city` column to polling_stations table |
| `src/integrations/supabase/types.ts` | Add `city` field to polling_stations types |
| `src/pages/admin/PollingStations.tsx` | Convert Region to text input, add City field, replace lat/long with GPS button |

---

## Result

After implementation:
- Region field becomes a text input (no dropdown)
- New City text input field appears next to Region
- GPS Location button replaces manual latitude/longitude entry
- Success state shows captured coordinates with option to clear
- Table displays City column alongside Region
- CSV export includes city data
