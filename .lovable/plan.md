## Add Published Date picker to News Article form

Add a date picker field in the **Publishing** card of the admin Content Form so admins can choose the article's published date (instead of always using "now").

### Changes (single file: `src/pages/admin/ContentForm.tsx`)

1. **Schema**: Add `published_at: z.date().optional()` to `baseSchema` (applies to all content types — useful for news, news-like updates, etc.).

2. **FormValues type**: Add `published_at?: Date`.

3. **Default values**: Add `published_at: undefined`.

4. **Populate on edit** (in `form.reset`): `published_at: existingContent.published_at ? new Date(existingContent.published_at) : undefined`.

5. **Save mutation** — replace line 340:
   ```ts
   published_at: values.is_published
     ? (values.published_at ? values.published_at.toISOString() : new Date().toISOString())
     : null,
   ```
   So if a date is picked, use it; otherwise default to now when publishing; null when unpublished.

6. **UI** — inside the Publishing `<Card>` (after the `is_published` switch FormField, ~line 1434), add a new FormField for `published_at` using the Shadcn Popover + Calendar pattern (matching existing `CalendarIcon`/`Calendar` imports already present in the file):
   - Label: "Published Date"
   - Description: "Optional. Defaults to now when publishing."
   - Trigger button shows `format(field.value, "PPP")` or "Pick a date"
   - `<Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus className="p-3 pointer-events-auto" />`
   - Include a small "Clear" button to reset to undefined.

### Notes
- All required imports (`Calendar`, `Popover*`, `CalendarIcon`, `format`, `cn`) are already present.
- Field is optional and applies to all content types since `baseSchema` is shared, but is most relevant for News.
- No DB migration needed — `published_at` already exists in `content_items`.