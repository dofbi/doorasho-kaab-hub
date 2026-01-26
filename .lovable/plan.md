
# Full Translation Support for Pages, Sections, and Widgets

## Overview

This plan implements comprehensive internationalization (i18n) support for all dynamic content in the CMS, including page sections (Testimonials, Team, Features, Stats) and widgets. Currently, only the basic page/section title and content fields support translation (English/Somali). This plan extends translation support to all nested data within sections and widgets.

---

## Current State

**Already Translated:**
- Page metadata: `title`, `title_so`, `description`, `description_so`
- Section fields: `title`, `title_so`, `content`, `content_so`
- Static UI strings via `LanguageContext` and JSON translation files

**Not Yet Translated:**
- Section settings data (testimonials, team members, features, stats)
- Widget settings (titles, content, button text)
- CTA button text in Hero/CTA sections
- Gallery image alt text

---

## Proposed Solution

### 1. Extend Section Settings with Translation Fields

Update the data structure for all section types to include Somali variants:

```text
Testimonials:
  - quote → quote, quote_so
  - author → author, author_so  
  - role → role, role_so

Team Members:
  - name → name, name_so
  - role → role, role_so
  - bio → bio, bio_so

Features:
  - title → title, title_so
  - description → description, description_so

Stats:
  - value → value, value_so
  - label → label, label_so

Hero/CTA Sections:
  - cta_text → cta_text, cta_text_so
  - button_text → button_text, button_text_so
```

### 2. Update Section Editors with Language Tabs

Each section editor will include English/Somali tabs for translatable fields:

- **TestimonialsEditor**: Quote, Author, Role in both languages
- **TeamEditor**: Name, Role, Bio in both languages
- **FeaturesEditor**: Title, Description in both languages
- **StatsEditor**: Value, Label in both languages
- **Hero/CTA settings**: CTA button text in both languages

### 3. Update PageBuilder Settings Panel

Add language tabs for Hero, CTA, and other section settings that contain translatable text (button labels, etc.).

### 4. Update Rendering Components

Modify `DynamicPage.tsx` and section components to read the appropriate language field based on the current language context:

```typescript
const getLocalizedField = (item, field) => {
  return language === 'so' ? (item[`${field}_so`] || item[field]) : item[field];
};
```

### 5. Widget Translation Support

Extend widget settings to support translated content:

- Banner widget: `title`, `title_so`, `subtitle`, `subtitle_so`, `cta_text`, `cta_text_so`
- Video widget: `title`, `title_so`
- Announcements widget: `title`, `title_so`
- HTML widget: `html_content`, `html_content_so`

Update `WidgetRenderer.tsx` to use language context.

---

## Technical Implementation

### Files to Create/Modify

| File | Changes |
|------|---------|
| `src/components/admin/section-editors/TestimonialsEditor.tsx` | Add Somali fields with language tabs |
| `src/components/admin/section-editors/TeamEditor.tsx` | Add Somali fields with language tabs |
| `src/components/admin/section-editors/FeaturesEditor.tsx` | Add Somali fields with language tabs |
| `src/components/admin/section-editors/StatsEditor.tsx` | Add Somali fields with language tabs |
| `src/pages/admin/PageBuilder.tsx` | Add language tabs for Hero/CTA settings |
| `src/pages/admin/Widgets.tsx` | Add translation fields for widget settings |
| `src/components/sections/TestimonialsSection.tsx` | Use language context for rendering |
| `src/components/sections/TeamSection.tsx` | Use language context for rendering |
| `src/components/sections/FeaturesSection.tsx` | Use language context for rendering |
| `src/components/sections/StatsSection.tsx` | Use language context for rendering |
| `src/pages/DynamicPage.tsx` | Pass language context to section rendering |
| `src/components/widgets/WidgetRenderer.tsx` | Use language context for all widget content |

---

## Component Changes

### Section Editor Updates

Each editor will be restructured with tabs:

```text
+-------------------+-------------------+
|     English       |      Somali       |
+-------------------+-------------------+
| Quote: [input]    | Quote (So): [input] |
| Author: [input]   | Author (So): [input] |
| Role: [input]     | Role (So): [input] |
+---------------------------------------+
| Photo URL: [input] (shared)           |
+---------------------------------------+
```

### PageBuilder Hero/CTA Settings

```text
+-------------------+-------------------+
|     English       |      Somali       |
+-------------------+-------------------+
| CTA Text: [input] | CTA Text (So): [input] |
+---------------------------------------+
| CTA Link: [input] (shared)            |
| Background: [color picker] (shared)   |
+---------------------------------------+
```

### Widget Form Updates

```text
Widget Settings:
+-------------------+-------------------+
|     English       |      Somali       |
+-------------------+-------------------+
| Title: [input]    | Title (So): [input] |
| Subtitle: [input] | Subtitle (So): [input] |
+---------------------------------------+
| Other settings... (shared)            |
+---------------------------------------+
```

---

## Data Structure Changes

### Testimonial Item

```typescript
interface Testimonial {
  quote: string;
  quote_so?: string;
  author: string;
  author_so?: string;
  role?: string;
  role_so?: string;
  image?: string; // Not translated
}
```

### Team Member Item

```typescript
interface TeamMember {
  name: string;
  name_so?: string;
  role: string;
  role_so?: string;
  bio?: string;
  bio_so?: string;
  image?: string; // Not translated
}
```

### Feature Item

```typescript
interface Feature {
  title: string;
  title_so?: string;
  description: string;
  description_so?: string;
  icon?: string; // Not translated
}
```

### Stat Item

```typescript
interface Stat {
  value: string;
  value_so?: string;
  label: string;
  label_so?: string;
}
```

### Widget Settings (Example: Banner)

```typescript
interface BannerSettings {
  title?: string;
  title_so?: string;
  subtitle?: string;
  subtitle_so?: string;
  cta_text?: string;
  cta_text_so?: string;
  cta_link?: string; // Not translated
  background_color?: string; // Not translated
}
```

---

## Rendering Logic

All section components will receive language context and use a helper function:

```typescript
import { useLanguage } from "@/contexts/LanguageContext";

function TestimonialsSection({ settings }) {
  const { language } = useLanguage();
  
  const getText = (item, field) => {
    if (language === 'so') {
      return item[`${field}_so`] || item[field];
    }
    return item[field];
  };

  return (
    <div>
      {testimonials.map(t => (
        <blockquote>{getText(t, 'quote')}</blockquote>
        <cite>{getText(t, 'author')}</cite>
      ))}
    </div>
  );
}
```

---

## Implementation Order

1. **Update Section Editors** - Add language tabs and Somali fields
   - TestimonialsEditor.tsx
   - TeamEditor.tsx
   - FeaturesEditor.tsx
   - StatsEditor.tsx

2. **Update PageBuilder Settings** - Add translation fields for Hero/CTA

3. **Update Section Components** - Add language-aware rendering
   - TestimonialsSection.tsx
   - TeamSection.tsx
   - FeaturesSection.tsx
   - StatsSection.tsx

4. **Update DynamicPage.tsx** - Ensure language context flows correctly

5. **Update Widget System** - Add translation fields and rendering
   - Widgets.tsx (admin form)
   - WidgetRenderer.tsx (frontend rendering)

6. **Update PagePreview.tsx** - Show correct language in admin preview

---

## Summary

| Feature | Description |
|---------|-------------|
| Section Content Translation | All text within testimonials, team, features, and stats sections |
| CTA/Hero Button Translation | Button text in hero and CTA sections |
| Widget Content Translation | Titles, subtitles, and button text in widgets |
| Language-Aware Rendering | All components read current language from context |
| Backward Compatible | Existing content without translations will fall back to English |
