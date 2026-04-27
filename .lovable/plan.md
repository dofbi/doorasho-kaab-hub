## Problem

In the polling-station finder filters, when a city is selected, a 4th dropdown appears with placeholder text like:

> `voterGuide.finder.pollingStation in Badhan`

The literal `voterGuide.finder.` prefix is leaking through because the i18n key `voterGuide.finder.pollingStation` is **not defined** in either `en.json` or `so.json`, so `t()` returns the raw key as fallback. Same issue for `allStationsInCity` and `clearSelection`.

## Fix

### 1. `src/components/sections/PollingStationFinderSection.tsx` (line 314)

Stop concatenating " in {city}" outside the translation. Use a single translation key with a `{city}` placeholder so Somali can have a totally different phrasing.

Change the placeholder from:
```tsx
placeholder={`${t("voterGuide.finder.pollingStation") || "Polling Station"} in ${locationFilter.value}`}
```
to:
```tsx
placeholder={(t("voterGuide.finder.pollingStationIn") || "Polling station in {city}").replace("{city}", locationFilter.value)}
```

Also update the `allStationsInCity` fallback similarly so the `{city}` interpolation works in Somali.

### 2. `src/i18n/translations/en.json`

Add under `voterGuide.finder`:
```json
"pollingStationIn": "Polling station in {city}",
"allStationsInCity": "All stations in {city}",
"clearSelection": "Clear selection"
```

### 3. `src/i18n/translations/so.json`

Add under `voterGuide.finder`:
```json
"pollingStationIn": "Raadi Goobta Codbixintaada",
"allStationsInCity": "Dhammaan goobaha {city}",
"clearSelection": "Tirtir xulashada"
```

(The Somali `pollingStationIn` intentionally omits `{city}` per the user's requested copy.)

## Result

- English: `Polling station in Badhan`
- Somali: `Raadi Goobta Codbixintaada`
- The leaking `voterGuide.finder.` prefix disappears in both languages.
