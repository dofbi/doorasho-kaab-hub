
# Update Incident Form Districts

## Problem Identified

The incident form district field currently uses placeholder values ("District 1", "District 2", etc.) instead of real Somalia districts. Additionally, districts should be filtered based on the selected region/state to provide a better user experience.

---

## Current State

**SystemFieldRenderer.tsx (lines 50-56)**
```tsx
const districtValues = [
  "district_1",
  "district_2",
  "district_3",
  "district_4",
  "other",
] as const;
```

**Translation files show placeholder text:**
- English: "District 1", "District 2", "District 3", "District 4", "Other"
- Somali: "Degmo 1", "Degmo 2", "Degmo 3", "Degmo 4", "Kuwa Kale"

---

## Solution

Implement region-based district filtering using actual Somali administrative divisions. When a user selects a region, only the relevant districts for that region will be shown.

---

## Implementation Steps

### Step 1: Create District Data Structure

Replace the flat `districtValues` array with a mapping of regions to their actual districts:

```text
districtsByRegion = {
  banadir: [abdiaziz, bondhere, daynile, dharkenley, hamar_jajab, 
            hamar_weyne, hodan, hawle_wadag, huriwa, karan, 
            shibis, shangani, waberi, wadajir, wardhigley, yaqshid, kaxda],
  
  hirshabelle: [beledweyne, buloburde, jalalaqsi, jowhar, balad, 
                adale, adan_yabal, mahaday],
  
  galmudug: [dhusamareb, abudwaq, adado, el_buur, el_dher, 
             galkayo_south, hobyo, harardhere],
  
  south_west: [baidoa, hudur, wajid, dinsoor, burhakaba, 
               el_barde, tiyeglow, qasahdhere, rabdhure],
  
  jubaland: [kismayo, afmadow, jamame, badhadhe, buale, 
             jilib, sakow, garbaharey, bardhere, luuq, dolow],
  
  puntland: [garowe, bosaso, qardho, eyl, burtinle, 
             galkayo_north, galdogob, jariban, iskushuban],
  
  somaliland: [hargeisa, burao, berbera, borama, erigavo, 
               gabiley, zeila, oodweyne, sheikh, las_anod],
  
  other: [other]
}
```

### Step 2: Update SystemFieldRenderer.tsx

1. Remove the static `districtValues` array
2. Add the `districtsByRegion` mapping object
3. Update the `district` case to:
   - Read the currently selected region from `formData.region`
   - Filter districts based on the selected region
   - Show a message if no region is selected yet

**Code change for district field (lines 286-311):**

```tsx
case "district":
  const selectedRegion = formData.region as string;
  const availableDistricts = selectedRegion 
    ? districtsByRegion[selectedRegion] || districtsByRegion.other 
    : [];
  
  return (
    <div className="space-y-2">
      <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
        {label}
      </Label>
      {!selectedRegion ? (
        <p className="text-sm text-muted-foreground">
          {t('report.form.selectRegionFirst')}
        </p>
      ) : (
        <Select
          value={(formData.district as string) || ""}
          onValueChange={(value) => setFormData({ ...formData, district: value })}
        >
          <SelectTrigger className="w-full bg-background">
            <SelectValue placeholder={placeholder || t('report.form.selectDistrict')} />
          </SelectTrigger>
          <SelectContent className="bg-background z-50">
            {availableDistricts.map((district) => (
              <SelectItem key={district} value={district}>
                {t(`report.districts.${district}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {errors.district && (
        <p className="text-sm text-destructive">{errors.district}</p>
      )}
    </div>
  );
```

### Step 3: Update Translation Files

Add all district names to both translation files:

**English (en.json) - districts section:**
```json
"districts": {
  "abdiaziz": "Abdiaziz",
  "bondhere": "Bondhere",
  "daynile": "Daynile",
  "dharkenley": "Dharkenley",
  "hamar_jajab": "Hamar Jajab",
  "hamar_weyne": "Hamar Weyne",
  "hodan": "Hodan",
  "hawle_wadag": "Hawle Wadag",
  "huriwa": "Huriwa",
  "karan": "Karan",
  "shibis": "Shibis",
  "shangani": "Shangani",
  "waberi": "Waberi",
  "wadajir": "Wadajir",
  "wardhigley": "Wardhigley",
  "yaqshid": "Yaqshid",
  "kaxda": "Kaxda",
  "beledweyne": "Beledweyne",
  "buloburde": "Buloburde",
  "jalalaqsi": "Jalalaqsi",
  "jowhar": "Jowhar",
  "balad": "Balad",
  "adale": "Adale",
  "adan_yabal": "Adan Yabal",
  "mahaday": "Mahaday",
  "dhusamareb": "Dhusamareb",
  "abudwaq": "Abudwaq",
  "adado": "Adado",
  "el_buur": "El Buur",
  "el_dher": "El Dher",
  "galkayo_south": "Galkayo (South)",
  "hobyo": "Hobyo",
  "harardhere": "Harardhere",
  "baidoa": "Baidoa",
  "hudur": "Hudur",
  "wajid": "Wajid",
  "dinsoor": "Dinsoor",
  "burhakaba": "Burhakaba",
  "el_barde": "El Barde",
  "tiyeglow": "Tiyeglow",
  "qasahdhere": "Qasahdhere",
  "rabdhure": "Rabdhure",
  "kismayo": "Kismayo",
  "afmadow": "Afmadow",
  "jamame": "Jamame",
  "badhadhe": "Badhadhe",
  "buale": "Bu'ale",
  "jilib": "Jilib",
  "sakow": "Sakow",
  "garbaharey": "Garbaharey",
  "bardhere": "Bardhere",
  "luuq": "Luuq",
  "dolow": "Dolow",
  "garowe": "Garowe",
  "bosaso": "Bosaso",
  "qardho": "Qardho",
  "eyl": "Eyl",
  "burtinle": "Burtinle",
  "galkayo_north": "Galkayo (North)",
  "galdogob": "Galdogob",
  "jariban": "Jariban",
  "iskushuban": "Iskushuban",
  "hargeisa": "Hargeisa",
  "burao": "Burao",
  "berbera": "Berbera",
  "borama": "Borama",
  "erigavo": "Erigavo",
  "gabiley": "Gabiley",
  "zeila": "Zeila",
  "oodweyne": "Oodweyne",
  "sheikh": "Sheikh",
  "las_anod": "Las Anod",
  "other": "Other"
}
```

**Somali (so.json) - districts section:**
Similar structure with Somali spellings where different (most district names are the same in Somali).

### Step 4: Add New Translation Key

Add the "select region first" hint message:

**English:**
```json
"selectRegionFirst": "Please select a region first"
```

**Somali:**
```json
"selectRegionFirst": "Fadlan marka hore dooro gobol"
```

### Step 5: Clear District When Region Changes

Update `Report.tsx` to clear the selected district when the region changes, preventing invalid district/region combinations.

This can be handled by watching for region changes and resetting the district value.

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/report/SystemFieldRenderer.tsx` | Add `districtsByRegion` mapping, update district field to be region-aware |
| `src/i18n/translations/en.json` | Add ~70 district translation keys |
| `src/i18n/translations/so.json` | Add ~70 district translation keys (Somali) |
| `src/pages/Report.tsx` | Clear district when region changes |

---

## Result

- Users will see real Somali district names instead of placeholders
- Districts are filtered based on selected region/state
- Better data quality for incident reports
- Improved user experience with relevant options only
