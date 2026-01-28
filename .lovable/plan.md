
# Extend Page Builder with More Templates, Sections & Feature Grids

## Overview

This plan adds new templates, section types, and feature grids to the Page Builder, giving admins more design options when creating and editing pages. All new components will support English/Somali localization and work with both new and existing dynamic pages.

---

## Current System Summary

| Component | Current Count | Location |
|-----------|---------------|----------|
| Page Templates | 7 | `Pages.tsx` |
| Section Types | 9 | `PageBuilder.tsx` |
| Section Components | 4 | `src/components/sections/` |
| Widget Types | 7 | `WidgetRenderer.tsx` |

---

## Phase 1: New Section Types

### New Sections to Add

| Section | Description | Use Case |
|---------|-------------|----------|
| **Accordion/FAQ** | Expandable question/answer blocks | FAQ pages, help sections |
| **Pricing Table** | Pricing cards with features list | Services, membership pages |
| **Timeline** | Vertical timeline with events | History, process, roadmap |
| **Logo Carousel** | Partner/sponsor logo display | About, landing pages |
| **Card Grid** | Flexible card layout with images | Services, resources |
| **Countdown Timer** | Event countdown with date picker | Election day, events |
| **Contact Info** | Structured contact details with map | Contact pages |
| **Image + Text** | Side-by-side image and content block | About, feature highlights |

### Technical Implementation

For each new section:

1. **Add to SECTION_TYPES array** in `PageBuilder.tsx`:
```typescript
{ value: "accordion", label: "FAQ/Accordion", icon: <HelpCircle /> },
{ value: "pricing", label: "Pricing Table", icon: <DollarSign /> },
{ value: "timeline", label: "Timeline", icon: <Calendar /> },
// ... etc
```

2. **Create Section Component** in `src/components/sections/`:
```
AccordionSection.tsx
PricingSection.tsx
TimelineSection.tsx
LogoCarouselSection.tsx
CardGridSection.tsx
CountdownSection.tsx
ContactInfoSection.tsx
ImageTextSection.tsx
```

3. **Create Section Editor** in `src/components/admin/section-editors/`:
```
AccordionEditor.tsx
PricingEditor.tsx
TimelineEditor.tsx
// ... etc
```

4. **Update renderers** in `DynamicPage.tsx` and `PagePreview.tsx`

---

## Phase 2: New Page Templates

### New Templates to Add

| Template | Sections Included | Use Case |
|----------|-------------------|----------|
| **Event Page** | Hero, Countdown, Features, Gallery, CTA | Elections, conferences |
| **Organization** | Hero, Stats, Timeline, Team, Testimonials | NGOs, institutions |
| **Pricing Page** | Hero, Pricing, Features, FAQ, CTA | Subscription services |
| **Resources Hub** | Hero, Card Grid, Categories, CTA | Document libraries |
| **News/Blog Home** | Hero, Recent News widget, Categories | News landing page |
| **Civic Education** | Hero, Video, Features, Stats, CTA | Learning pages |

### Implementation

Add to `PAGE_TEMPLATES` array in `Pages.tsx`:

```typescript
{
  id: "event",
  name: "Event Page",
  description: "Countdown, schedule, and registration",
  icon: <Calendar />,
  sections: [
    { section_type: "hero", title: "Event Name", ... },
    { section_type: "countdown", ... },
    { section_type: "features", title: "Event Highlights", ... },
    { section_type: "gallery", title: "Past Events", ... },
    { section_type: "cta", title: "Register Now", ... },
  ],
},
```

---

## Phase 3: Enhanced Feature Grids

### New Grid Layouts

| Layout | Columns | Style |
|--------|---------|-------|
| **Icon Grid** | 2-6 configurable | Icon + title + description |
| **Image Card Grid** | 2-4 configurable | Image + title + link |
| **Number Stats Grid** | 2-4 columns | Large numbers with labels |
| **Process Steps** | 3-6 horizontal | Numbered steps with icons |
| **Comparison Grid** | 2-3 columns | Feature comparison |

### Enhanced FeaturesSection Settings

Extend the existing Features section with new layout options:

```typescript
interface FeaturesSectionSettings {
  features?: Feature[];
  layout: 'grid' | 'list' | 'cards' | 'steps' | 'comparison';
  columns: 2 | 3 | 4 | 6;
  icon_style: 'circle' | 'square' | 'outline' | 'none';
  show_description: boolean;
  card_style: 'shadow' | 'border' | 'flat';
}
```

---

## Files to Create

| File | Purpose |
|------|---------|
| `src/components/sections/AccordionSection.tsx` | FAQ/Accordion display |
| `src/components/sections/PricingSection.tsx` | Pricing table display |
| `src/components/sections/TimelineSection.tsx` | Timeline display |
| `src/components/sections/LogoCarouselSection.tsx` | Logo/partner carousel |
| `src/components/sections/CardGridSection.tsx` | Flexible card grid |
| `src/components/sections/CountdownSection.tsx` | Countdown timer |
| `src/components/sections/ContactInfoSection.tsx` | Contact details block |
| `src/components/sections/ImageTextSection.tsx` | Image + text layout |
| `src/components/admin/section-editors/AccordionEditor.tsx` | FAQ items editor |
| `src/components/admin/section-editors/PricingEditor.tsx` | Pricing tiers editor |
| `src/components/admin/section-editors/TimelineEditor.tsx` | Timeline items editor |
| `src/components/admin/section-editors/LogoCarouselEditor.tsx` | Logo URLs editor |
| `src/components/admin/section-editors/CardGridEditor.tsx` | Cards editor |
| `src/components/admin/section-editors/CountdownEditor.tsx` | Date/time picker |
| `src/components/admin/section-editors/ContactInfoEditor.tsx` | Contact fields editor |
| `src/components/admin/section-editors/ImageTextEditor.tsx` | Layout options editor |

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/pages/admin/PageBuilder.tsx` | Add new section types to SECTION_TYPES, add editor cases |
| `src/pages/admin/Pages.tsx` | Add new templates to PAGE_TEMPLATES |
| `src/pages/DynamicPage.tsx` | Add rendering cases for new sections |
| `src/components/admin/PagePreview.tsx` | Add preview cases for new sections |
| `src/components/sections/index.ts` | Export new section components |
| `src/components/admin/section-editors/index.ts` | Export new editor components |
| `src/components/sections/FeaturesSection.tsx` | Add layout variants |

---

## Example: Accordion Section

### AccordionSection.tsx

```typescript
interface AccordionItem {
  question: string;
  question_so?: string;
  answer: string;
  answer_so?: string;
}

interface AccordionSectionSettings {
  items?: AccordionItem[];
  allow_multiple?: boolean;
}

export function AccordionSection({ title, settings }: Props) {
  const items = settings.items || [];
  const { language } = useLanguage();
  
  return (
    <section className="py-16">
      <div className="max-w-3xl mx-auto px-4">
        {title && <h2 className="text-3xl font-bold mb-8 text-center">{title}</h2>}
        <Accordion type={settings.allow_multiple ? "multiple" : "single"}>
          {items.map((item, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger>
                {language === 'so' ? item.question_so || item.question : item.question}
              </AccordionTrigger>
              <AccordionContent>
                {language === 'so' ? item.answer_so || item.answer : item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
```

### AccordionEditor.tsx

Similar pattern to existing editors (TestimonialsEditor, FeaturesEditor):
- Add/remove items
- English/Somali tabs for each item
- Question and answer fields

---

## Example: Timeline Section

### TimelineSectionSettings

```typescript
interface TimelineEvent {
  date: string;
  date_so?: string;
  title: string;
  title_so?: string;
  description: string;
  description_so?: string;
  icon?: string;
}

interface TimelineSectionSettings {
  events?: TimelineEvent[];
  layout: 'vertical' | 'horizontal';
}
```

Renders as a vertical or horizontal timeline with dates, icons, and descriptions.

---

## Implementation Order

### Week 1: Core Sections
1. AccordionSection + Editor (FAQ)
2. TimelineSection + Editor
3. CardGridSection + Editor
4. Update PageBuilder and DynamicPage

### Week 2: Advanced Sections
5. PricingSection + Editor
6. CountdownSection + Editor
7. ContactInfoSection + Editor
8. ImageTextSection + Editor
9. LogoCarouselSection + Editor

### Week 3: Templates & Polish
10. Add 6 new page templates
11. Enhanced FeaturesSection layouts
12. Testing and refinement

---

## Database Considerations

No database schema changes required. All new section data is stored in the existing `settings` JSONB column of `page_sections` table.

---

## Localization

All new sections follow the established pattern:
- Each text field has a `_so` variant for Somali
- Editors use English/Somali tabs
- Rendering uses the `getLocalizedText()` helper

---

## Benefits

| Feature | Benefit |
|---------|---------|
| 8 New Sections | More design flexibility |
| 6 New Templates | Faster page creation |
| Enhanced Grids | Professional layouts |
| No Code Changes for Admins | Visual editing for all |
| Full i18n Support | English/Somali translations |
| Works on Existing Pages | Add new sections to any page |

---

## Summary

This extension adds significant new capabilities to the Page Builder:

- **8 new section types**: Accordion, Pricing, Timeline, Logo Carousel, Card Grid, Countdown, Contact Info, Image + Text
- **6 new page templates**: Event, Organization, Pricing, Resources, News, Civic Education
- **Enhanced feature grids**: Multiple layout options, configurable columns, styling variants

All additions follow existing patterns, require no database changes, and maintain full bilingual support. Admins can immediately use new sections and templates on both new and existing pages through the visual editor.
