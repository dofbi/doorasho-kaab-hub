
# Customizable System Pages for Admins

## Overview

This plan enables admins to customize the content of the main "system" pages (Home, Learn, Voter Guide, Updates, Report, Track, Resources) without modifying code. Admins will be able to edit hero sections, stats, categories, and other page-specific content through the admin dashboard.

---

## Current Limitations

| Page | Current State |
|------|---------------|
| **Home (Index)** | Hardcoded hero text, stats, quick actions, and recent updates |
| **Learn** | Hardcoded categories, stats |
| **Voter Guide** | Hardcoded hero text, checklist items |
| **Updates** | Hardcoded categories and region filters |
| **Report** | Hardcoded hero text and info banner (but form is dynamic) |
| **Track** | Hardcoded hero text and status labels |
| **Resources** | Hardcoded categories, hero text |

---

## Proposed Solution

### 1. Extend Site Settings with Page-Specific Configurations

Add new setting keys to the `site_settings` table for each system page:

```
page_home    → Hero content, stats, quick action visibility
page_learn   → Hero content, filter categories  
page_voter_guide → Hero content
page_updates → Hero content, category filters, region filters
page_report  → Hero content, info banner
page_track   → Hero content
page_resources → Hero content, category filters
```

### 2. New Settings Interface Structure

Each page setting will have a structured JSON format:

```typescript
interface SystemPageSettings {
  // Hero Section (all pages have this)
  hero: {
    title: string;
    title_so: string;
    subtitle: string;
    subtitle_so: string;
    cta_buttons?: Array<{
      text: string;
      text_so: string;
      link: string;
      variant: 'primary' | 'outline';
    }>;
  };
  
  // Page-specific settings
  stats?: Array<{
    label: string;
    label_so: string;
    value: string;
    icon: string;
  }>;
  
  categories?: Array<{
    key: string;
    label: string;
    label_so: string;
    visible: boolean;
  }>;
  
  regions?: Array<{
    key: string;
    label: string;
    label_so: string;
    visible: boolean;
  }>;
  
  info_banner?: {
    title: string;
    title_so: string;
    description: string;
    description_so: string;
    visible: boolean;
  };
}
```

### 3. Admin Interface for System Pages

Add a new tab or section in Site Settings called "System Pages" where admins can:

- Edit hero section content (title, subtitle, CTA buttons)
- Configure stats and metrics (Home page)
- Manage filter categories (Learn, Updates, Resources)
- Toggle visibility of sections
- Customize info banners (Report page)

---

## Technical Implementation

### Database Changes

Insert default settings for each page into `site_settings`:

| setting_key | Content |
|-------------|---------|
| `page_home` | Hero, stats, quick actions config |
| `page_learn` | Hero, categories |
| `page_voter_guide` | Hero |
| `page_updates` | Hero, categories, regions |
| `page_report` | Hero, info banner |
| `page_track` | Hero |
| `page_resources` | Hero, categories |

### Files to Modify

| File | Changes |
|------|---------|
| `src/hooks/useSiteSettings.ts` | Add interfaces and hooks for page settings |
| `src/pages/admin/SiteSettings.tsx` | Add "System Pages" tab with editors |
| `src/pages/Index.tsx` | Fetch and use page_home settings |
| `src/pages/Learn.tsx` | Fetch and use page_learn settings |
| `src/pages/VoterGuide.tsx` | Fetch and use page_voter_guide settings |
| `src/pages/Updates.tsx` | Fetch and use page_updates settings |
| `src/pages/Report.tsx` | Fetch and use page_report settings |
| `src/pages/Track.tsx` | Fetch and use page_track settings |
| `src/pages/Resources.tsx` | Fetch and use page_resources settings |

---

## Admin UI Design

### System Pages Tab Structure

```
Site Settings
├── Header
├── Footer  
├── Branding
└── System Pages (NEW)
    ├── Home Page
    │   ├── Hero Section (title, subtitle, CTAs)
    │   ├── Stats Section (configurable metrics)
    │   └── Quick Actions (visibility toggles)
    ├── Learn Page
    │   ├── Hero Section
    │   └── Categories (add/remove/reorder)
    ├── Voter Guide Page
    │   └── Hero Section
    ├── Updates Page
    │   ├── Hero Section
    │   ├── Categories
    │   └── Region Filters
    ├── Report Page
    │   ├── Hero Section
    │   └── Info Banner
    ├── Track Page
    │   └── Hero Section
    └── Resources Page
        ├── Hero Section
        └── Categories
```

### Hero Section Editor

Each page will have a hero editor with English/Somali tabs:

```
+-------------------+-------------------+
|     English       |      Somali       |
+-------------------+-------------------+
| Title: [input]    | Title (So): [input] |
| Subtitle: [textarea] | Subtitle (So): [textarea] |
+---------------------------------------+
| CTA Buttons:                          |
| [+ Add Button]                        |
| Button 1: [text] [link] [variant] [x] |
+---------------------------------------+
```

### Categories/Filters Editor

```
Categories:
+------------------------------------------+
| [x] All        | All (So): Dhamaan       |
| [x] News       | News (So): Wararka      |
| [ ] Sports     | Sports (So): Ciyaaraha  | <- Hidden
| [+ Add Category]                         |
+------------------------------------------+
```

---

## Implementation Order

1. **Database Migration** - Add default settings for all system pages
2. **Extend useSiteSettings Hook** - Add interfaces and fetch functions
3. **Create System Pages Editor** - New tab in SiteSettings.tsx
4. **Update Index.tsx** - Use dynamic settings for Home page
5. **Update Learn.tsx** - Use dynamic settings
6. **Update VoterGuide.tsx** - Use dynamic settings
7. **Update Updates.tsx** - Use dynamic settings
8. **Update Report.tsx** - Use dynamic settings
9. **Update Track.tsx** - Use dynamic settings
10. **Update Resources.tsx** - Use dynamic settings

---

## Example: Home Page Settings

```json
{
  "hero": {
    "title": "Empowering Every Citizen",
    "title_so": "Xoojinta Muwaadin Kasta",
    "subtitle": "Your comprehensive platform for civic education...",
    "subtitle_so": "Maddalkaaga dhammaystiran ee waxbarashada...",
    "cta_buttons": [
      {
        "text": "Start Learning",
        "text_so": "Bilow Barashada",
        "link": "/learn",
        "variant": "outline"
      },
      {
        "text": "Find Polling Station",
        "text_so": "Raadi Goobta Codbixinta",
        "link": "/voter-guide",
        "variant": "outline"
      }
    ]
  },
  "stats": [
    { "value": "4.2M+", "label": "Citizens Educated", "label_so": "Muwaadiniinta La Waxbaray", "icon": "Users" },
    { "value": "125K+", "label": "Courses Completed", "label_so": "Koorsooyin La Dhamaystiray", "icon": "GraduationCap" }
  ],
  "quick_actions": [
    { "key": "learn", "visible": true },
    { "key": "voter-guide", "visible": true },
    { "key": "report", "visible": true },
    { "key": "track", "visible": true },
    { "key": "updates", "visible": true },
    { "key": "resources", "visible": true }
  ]
}
```

---

## Benefits

| Feature | Benefit |
|---------|---------|
| No-Code Customization | Admins can update content without developer help |
| Full i18n Support | All content supports English and Somali |
| Consistent Experience | Same editing patterns as other CMS features |
| Backward Compatible | Falls back to defaults if settings don't exist |
| Granular Control | Toggle visibility of sections, categories, regions |

---

## Summary

This enhancement allows admins to fully customize the main system pages through the existing Site Settings interface. Each page's hero section, stats, categories, and other content can be edited with full translation support, making the entire application content-manageable without code changes.
