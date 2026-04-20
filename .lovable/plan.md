
The user wants the "Region / State" field in the Ambassador Application form to be a dropdown with these 7 Somali federal states: Puntland, Galmudug, Hirshabelle, Southwest, Jubaland, Benadir, Somaliland.

Currently `region` is a text input. I'll update the `application_form.fields` JSONB in `site_settings` (row `page_ambassadors`) to convert the `region` field to type `select` with these options (EN + SO labels), keeping it required and preserving its existing `sort_order`, `label`, and `is_system` flag.

## Plan

**Single migration** — `UPDATE site_settings` to patch the `region` field inside `application_form.fields`:

- Change `type` from `text` → `select`
- Add `options` array with 7 federal states:
  - Puntland / Puntland
  - Galmudug / Galmudug
  - Hirshabelle / Hirshabelle
  - Southwest / Koonfur Galbeed
  - Jubaland / Jubaland
  - Benadir / Banaadir
  - Somaliland / Somaliland
- Keep `required: true`, `visible: true`, `is_system: true`, existing labels and sort_order
- Update placeholder to "Select your region" / "Dooro gobolkaaga"

Done via a JSONB array rebuild in the migration (read existing fields, replace the `region` entry, write back).

### Files touched
- `supabase/migrations/<new>.sql` — patch `region` field in `page_ambassadors.application_form.fields`

No code changes needed — the dynamic form, admin modal, and public archive modal all already handle `select` fields with bilingual options. Existing submissions storing free-text region values remain valid (they'll just display as raw strings in the modal).
