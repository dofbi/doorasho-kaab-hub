
Add the site logo to the top of the exported Incident Detail PDF.

## Plan

**File:** `src/pages/admin/IncidentDetail.tsx`

1. **Pull the logo URL from site settings**
   - Import `useHeaderSettings` (or whichever hook the file already uses for site settings) and read `headerSettings?.logo_url` and `logo_text` near the top of the component.

2. **Inject the logo into the print HTML** (inside `handleExportPDF`, around lines 985–995)
   - Build a `logoHtml` string before the template:
     ```
     const logoHtml = logoUrl
       ? `<img src="${logoUrl}" alt="${logoText}" class="logo" />`
       : `<div class="logo-text">${logoText}</div>`;
     ```
   - Insert it as the first element inside `.header`, above the "INCIDENT REPORT" title.

3. **Add CSS in the `<style>` block** (around lines 887–895)
   ```css
   .logo {
     max-height: 60px;
     max-width: 220px;
     object-fit: contain;
     margin-bottom: 16px;
     display: block;
   }
   .logo-text {
     font-size: 20px;
     font-weight: 700;
     margin-bottom: 12px;
     color: #1a1a1a;
   }
   ```

4. **Fallback behavior**
   - If `logo_url` is missing, render the `logo_text` as styled text so the PDF header always has branding.
   - The logo URL is a public Supabase storage URL, so it loads fine in the new print window without auth.

No other files change. Print-trigger logic, layout, and existing sections remain untouched.
