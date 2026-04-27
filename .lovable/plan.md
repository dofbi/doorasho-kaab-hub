## Change

Update the Somali translation for the polling-station dropdown placeholder so it includes the selected city name.

### `src/i18n/translations/so.json`

Change:
```json
"pollingStationIn": "Raadi Goobta Codbixintaada",
```
to:
```json
"pollingStationIn": "Goobaha Codbixinta {city}",
```

The `{city}` placeholder is already replaced at runtime with the selected city name (e.g. `Badhan`), producing: **"Goobaha Codbixinta Badhan"**.

No other files need changes.