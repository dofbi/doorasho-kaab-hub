
# Extend Page Builder Sections to System Dynamic Pages

## Overview

This plan enables admins to add the full range of Page Builder sections (Quick Actions, Recent News, Incident Charts, Features, Testimonials, etc.) to **system pages** like Home, Learn, Voter Guide, Updates, Report, Track, and Resources - not just custom pages created through the Page Builder.

---

## Current Architecture

### Two Separate Systems

| System | Pages | How Content is Stored | Editor Location |
|--------|-------|----------------------|-----------------|
| **System Pages** | Home, Learn, Updates, etc. | `site_settings` table (JSONB) | Site Settings → System Pages |
| **Custom Pages** | Any page created in Page Builder | `pages` + `page_sections` tables | Admin → Pages → Page Builder |

### The Gap

Currently, system pages have limited, hardcoded section types (Hero, Stats, Quick Actions for Home). Custom pages have access to 20+ section types via the Page Builder. This creates inconsistency where admins can't add features like:
- Recent News feeds to the Home page
- Incident Charts to the Learn page
- Testimonials to system pages
- FAQ/Accordion to any system page

---

## Proposed Solution

### Approach: Unified Section System for System Pages

Create a **System Page Section Manager** that allows admins to add any Page Builder section type to system pages while preserving existing functionality.

### How It Works

```text
System Pages Editor
        |
        v
+------------------+     +-------------------+
| Existing Hero,   |  +  | Additional        |
| Stats, Quick     |     | Sections (any     |
| Actions editors  |     | section type)     |
+------------------+     +-------------------+
        |                        |
        v                        v
  site_settings           page_sections
  (page_home, etc.)       (system_page_id)
```

### Key Changes

1. **Create virtual page entries** for each system page in the `pages` table (flagged as `is_system_page = true`)
2. **Enable section management** using existing `page_sections` infrastructure
3. **Render sections** in system page components after the hardcoded content

---

## Technical Implementation

### Phase 1: Database Setup

Add a migration to create system page entries in the `pages` table:

```sql
-- Add column to identify system pages
ALTER TABLE pages ADD COLUMN IF NOT EXISTS is_system_page boolean DEFAULT false;

-- Insert system page entries (if they don't exist)
INSERT INTO pages (title, slug, is_system_page, is_published)
VALUES 
  ('Home', '__system_home', true, true),
  ('Learn', '__system_learn', true, true),
  ('Voter Guide', '__system_voter_guide', true, true),
  ('Updates', '__system_updates', true, true),
  ('Report', '__system_report', true, true),
  ('Track', '__system_track', true, true),
  ('Resources', '__system_resources', true, true)
ON CONFLICT (slug) DO NOTHING;
```

This allows us to use the existing `page_sections` table to store sections for system pages.

### Phase 2: New Hooks

Create hooks to fetch sections for system pages:

**File: `src/hooks/useSystemPageSections.ts`**

```typescript
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { PageSection } from "./usePages";

export function useSystemPageId(systemSlug: string) {
  return useQuery({
    queryKey: ["system-page", systemSlug],
    queryFn: async () => {
      const { data } = await supabase
        .from("pages")
        .select("id")
        .eq("slug", systemSlug)
        .eq("is_system_page", true)
        .maybeSingle();
      return data?.id || null;
    },
  });
}

export function useSystemPageSections(systemSlug: string) {
  const { data: pageId } = useSystemPageId(systemSlug);
  
  return useQuery({
    queryKey: ["page-sections", pageId],
    queryFn: async () => {
      if (!pageId) return [];
      const { data } = await supabase
        .from("page_sections")
        .select("*")
        .eq("page_id", pageId)
        .order("sort_order", { ascending: true });
      return (data || []) as PageSection[];
    },
    enabled: !!pageId,
  });
}
```

### Phase 3: Update System Pages Editor

Add a section manager to the System Pages Editor that allows adding Page Builder sections.

**File: `src/components/admin/settings/SystemPageSectionManager.tsx`**

This component will:
- Display existing sections for the system page
- Allow adding new sections using the same SECTION_TYPES as Page Builder
- Provide section editors (reusing existing editors from `section-editors/`)
- Support drag-and-drop reordering

### Phase 4: Update System Page Components

Update each system page to render additional sections after the hardcoded content.

**Example: `src/pages/Index.tsx` (Home page)**

```typescript
import { useSystemPageSections } from "@/hooks/useSystemPageSections";
import { SectionRenderer } from "@/components/sections/SectionRenderer";

export default function Index() {
  // ... existing code ...
  const { data: additionalSections = [] } = useSystemPageSections("__system_home");

  return (
    <Layout>
      {/* Existing Hero Section */}
      {/* Existing Stats Section */}
      {/* Existing Quick Actions */}
      
      {/* Additional Sections from Page Builder */}
      {additionalSections
        .filter(s => s.is_visible)
        .map(section => (
          <SectionRenderer key={section.id} section={section} />
        ))
      }
      
      {/* Existing CTA Section */}
    </Layout>
  );
}
```

### Phase 5: Create Section Renderer Component

Create a reusable component that renders any section type:

**File: `src/components/sections/SectionRenderer.tsx`**

```typescript
import type { PageSection } from "@/hooks/usePages";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  TestimonialsSection,
  TeamSection,
  FeaturesSection,
  StatsSection,
  AccordionSection,
  TimelineSection,
  PricingSection,
  LogoCarouselSection,
  CardGridSection,
  CountdownSection,
  ContactInfoSection,
  ImageTextSection,
  QuickActionsSection,
  RecentNewsSection,
  IncidentChartSection,
} from "@/components/sections";

interface SectionRendererProps {
  section: PageSection;
}

export function SectionRenderer({ section }: SectionRendererProps) {
  const { language } = useLanguage();
  
  const title = language === 'so' && section.title_so 
    ? section.title_so 
    : section.title;
  const content = language === 'so' && section.content_so 
    ? section.content_so 
    : section.content;
  const settings = (section.settings as Record<string, unknown>) || {};

  switch (section.section_type) {
    case 'testimonials':
      return <TestimonialsSection title={title} content={content} settings={settings} />;
    case 'team':
      return <TeamSection title={title} content={content} settings={settings} />;
    case 'features':
      return <FeaturesSection title={title} content={content} settings={settings} />;
    // ... all other section types
    default:
      return null;
  }
}
```

---

## Files to Create

| File | Purpose |
|------|---------|
| `src/hooks/useSystemPageSections.ts` | Hooks for system page sections |
| `src/components/sections/SectionRenderer.tsx` | Universal section renderer |
| `src/components/admin/settings/SystemPageSectionManager.tsx` | Admin UI for managing system page sections |

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/pages/Index.tsx` | Add additional sections rendering |
| `src/pages/Learn.tsx` | Add additional sections rendering |
| `src/pages/VoterGuide.tsx` | Add additional sections rendering |
| `src/pages/Updates.tsx` | Add additional sections rendering |
| `src/pages/Report.tsx` | Add additional sections rendering |
| `src/pages/Track.tsx` | Add additional sections rendering |
| `src/pages/Resources.tsx` | Add additional sections rendering |
| `src/components/admin/settings/SystemPagesEditor.tsx` | Add section manager UI |

---

## Database Migration

```sql
-- Add is_system_page column
ALTER TABLE pages ADD COLUMN IF NOT EXISTS is_system_page boolean DEFAULT false;

-- Create index for system page lookups
CREATE INDEX IF NOT EXISTS idx_pages_is_system_page ON pages(is_system_page) WHERE is_system_page = true;

-- Insert system page entries
INSERT INTO pages (title, title_so, slug, is_system_page, is_published)
VALUES 
  ('Home', 'Bogga Hore', '__system_home', true, true),
  ('Learn', 'Baro', '__system_learn', true, true),
  ('Voter Guide', 'Hagaha Doorashada', '__system_voter_guide', true, true),
  ('Updates', 'Wararka', '__system_updates', true, true),
  ('Report', 'Warbixin', '__system_report', true, true),
  ('Track', 'Raadi', '__system_track', true, true),
  ('Resources', 'Kheyraadka', '__system_resources', true, true)
ON CONFLICT (slug) DO NOTHING;
```

---

## Admin UI Flow

```text
Admin Dashboard
      |
      v
Site Settings
      |
      v
System Pages Tab
      |
      +---> Home Page
      |        |
      |        +---> Hero Editor (existing)
      |        +---> Stats Editor (existing)
      |        +---> Quick Actions Editor (existing)
      |        +---> [+ Add Section] <-- NEW!
      |               |
      |               +---> Testimonials
      |               +---> Features Grid
      |               +---> Recent News
      |               +---> Incident Chart
      |               +---> FAQ/Accordion
      |               +---> ... (all 20+ section types)
      |
      +---> Learn Page
      +---> Voter Guide Page
      +---> ...
```

---

## Section Insertion Points

Each system page will have a designated insertion point for additional sections:

| Page | Insertion Point |
|------|-----------------|
| Home | After Quick Actions, before CTA |
| Learn | After Stats, before course grid |
| Voter Guide | After hero, before map |
| Updates | After hero, before news list |
| Report | After hero, before form |
| Track | After hero, before tracking form |
| Resources | After hero, before resource list |

---

## Benefits

| Feature | Benefit |
|---------|---------|
| **Unified Section System** | All 20+ section types available on all pages |
| **No Code Changes for Admins** | Visual editor for adding sections |
| **Preserves Existing Structure** | Original system page content remains intact |
| **Full Localization** | English/Somali support for all sections |
| **Consistent Experience** | Same section editors as Page Builder |
| **Flexible Positioning** | Admins control section order |

---

## Summary

This implementation:

1. **Extends the existing Page Builder section system** to work with system pages
2. **Creates virtual page entries** for each system page to store sections
3. **Adds a Section Manager** to the System Pages Editor
4. **Updates all 7 system page components** to render additional sections
5. **Creates a reusable SectionRenderer** component for consistent rendering
6. **Requires one database migration** to add the `is_system_page` column and entries
7. **Maintains backward compatibility** with existing system page settings
