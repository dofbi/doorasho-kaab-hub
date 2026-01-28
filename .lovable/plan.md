

# Add More Sections, Quick Action Cards, Incident Charts & Recent News

## Overview

This plan extends the Page Builder with additional dynamic sections that admins can add to any page. We'll create new section types that pull live data from the database, including incident analytics charts and recent news feeds.

---

## New Section Types to Add

| Section Type | Description | Data Source |
|--------------|-------------|-------------|
| **Quick Actions** | Grid of action cards with icons, titles, and links | Admin-configured |
| **Recent News** | Dynamic news feed section | `content_items` table |
| **Incident Status Chart** | Pie chart showing incident status distribution | `incidents` table |
| **Incident Type Chart** | Bar chart showing incidents by type | `incidents` table |
| **Incident Region Chart** | Bar chart showing incidents by region | `incidents` table |
| **Incident Priority Chart** | Donut chart showing priority levels | `incidents` table |
| **Incident Trend Chart** | Area chart showing incidents over time | `incidents` table |

---

## Technical Architecture

### Approach 1: New Section Types (Recommended)

Create dedicated section types that can be added to any page through the Page Builder. This approach:
- Uses existing `page_sections` table with `settings` JSONB
- Follows the established pattern from Testimonials, Features, etc.
- No database schema changes required
- Full admin control over configuration

### Data Flow for Chart Sections

```text
Page Builder -> Section Settings (chart type, filters, display options)
      |
      v
DynamicPage -> ChartSection Component
      |
      v
useQuery -> Fetch incidents data from Supabase
      |
      v
Render existing chart components (StatusChart, TypeChart, etc.)
```

---

## Files to Create

### Section Display Components

| File | Purpose |
|------|---------|
| `src/components/sections/QuickActionsSection.tsx` | Grid of action cards |
| `src/components/sections/RecentNewsSection.tsx` | Dynamic news feed |
| `src/components/sections/IncidentChartSection.tsx` | Embeddable incident charts |

### Section Editor Components

| File | Purpose |
|------|---------|
| `src/components/admin/section-editors/QuickActionsEditor.tsx` | Manage action cards |
| `src/components/admin/section-editors/RecentNewsEditor.tsx` | Configure news display |
| `src/components/admin/section-editors/IncidentChartEditor.tsx` | Choose chart type and options |

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/pages/admin/PageBuilder.tsx` | Add 3 new section types to `SECTION_TYPES` array |
| `src/pages/DynamicPage.tsx` | Add rendering cases for new sections |
| `src/components/admin/PagePreview.tsx` | Add preview cases for new sections |
| `src/components/sections/index.ts` | Export new section components |
| `src/components/admin/section-editors/index.ts` | Export new editor components |

---

## Section Details

### 1. Quick Actions Section

A grid of action cards perfect for home pages and landing pages.

**Settings Structure:**
```typescript
interface QuickAction {
  icon: string;           // Lucide icon name (e.g., "FileText", "Vote")
  title: string;
  title_so?: string;
  description?: string;
  description_so?: string;
  link: string;
  color?: string;         // Optional accent color
}

interface QuickActionsSectionSettings {
  actions: QuickAction[];
  columns: 2 | 3 | 4;
  style: 'cards' | 'minimal' | 'outlined';
}
```

**Display:**
- Responsive grid (2-4 columns)
- Icon + title + optional description
- Clickable cards linking to internal/external pages
- Localized text support

---

### 2. Recent News Section

A section that dynamically displays latest news articles.

**Settings Structure:**
```typescript
interface RecentNewsSectionSettings {
  count: number;           // Number of articles (3-12)
  category?: string;       // Optional category filter
  layout: 'grid' | 'list' | 'featured';
  show_images: boolean;
  show_excerpt: boolean;
  show_date: boolean;
  cta_text?: string;
  cta_text_so?: string;
  cta_link?: string;
}
```

**Display:**
- Fetches from `content_items` table where `content_type = 'news'`
- Multiple layout options
- Optional "View All" CTA button
- Fully localized

---

### 3. Incident Chart Section

Embed live incident analytics charts on any page.

**Settings Structure:**
```typescript
interface IncidentChartSectionSettings {
  chart_type: 'status' | 'type' | 'region' | 'priority' | 'trend';
  title?: string;
  title_so?: string;
  days?: number;           // For trend chart (default 30)
  show_legend: boolean;
  height: number;          // Chart height in pixels
}
```

**Available Charts:**
| Chart Type | Description | Existing Component |
|------------|-------------|-------------------|
| `status` | Status distribution pie chart | `StatusChart` |
| `type` | Incidents by type bar chart | `TypeChart` |
| `region` | Incidents by region bar chart | `RegionChart` |
| `priority` | Priority distribution donut | `PriorityChart` |
| `trend` | 30-day trend line | `TrendChart` |

**Security Note:**
- Charts show aggregate/summary data only
- No PII or sensitive incident details exposed
- Uses existing RLS policies (admin view for full data, public view for summaries)

---

## Implementation Details

### QuickActionsSection.tsx

```typescript
export function QuickActionsSection({ title, content, settings }: Props) {
  const { language } = useLanguage();
  const actions = settings.actions || [];
  const columns = settings.columns || 3;
  
  const getIcon = (iconName: string) => {
    const icons: Record<string, LucideIcon> = {
      FileText, Vote, GraduationCap, MapPin, AlertTriangle, Phone, ...
    };
    return icons[iconName] || FileText;
  };
  
  return (
    <section className="py-16">
      <div className="container-app">
        {title && <h2>...</h2>}
        <div className={`grid grid-cols-2 md:grid-cols-${columns} gap-4`}>
          {actions.map((action, i) => {
            const Icon = getIcon(action.icon);
            const actionTitle = language === 'so' 
              ? action.title_so || action.title 
              : action.title;
            return (
              <Link to={action.link} key={i}>
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6 text-center">
                    <Icon className="h-10 w-10 mx-auto mb-4" />
                    <h3>{actionTitle}</h3>
                    {action.description && <p>...</p>}
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
```

### RecentNewsSection.tsx

```typescript
export function RecentNewsSection({ title, content, settings }: Props) {
  const { language } = useLanguage();
  const count = settings.count || 6;
  
  const { data: news = [] } = useQuery({
    queryKey: ["section-news", count, settings.category],
    queryFn: async () => {
      let query = supabase
        .from("content_items")
        .select("id, title, excerpt, featured_image, published_at, slug")
        .eq("content_type", "news")
        .eq("is_published", true)
        .order("published_at", { ascending: false })
        .limit(count);
      
      if (settings.category) {
        query = query.eq("category", settings.category);
      }
      
      const { data } = await query;
      return data || [];
    },
  });
  
  // Render news cards in grid/list/featured layout
}
```

### IncidentChartSection.tsx

```typescript
export function IncidentChartSection({ title, settings }: Props) {
  const { language } = useLanguage();
  
  const { data: incidents = [] } = useQuery({
    queryKey: ["section-incidents-chart"],
    queryFn: async () => {
      const { data } = await supabase
        .from("incidents")
        .select("id, status, incident_type, region, priority, created_at");
      return data || [];
    },
  });
  
  // Compute chart data based on settings.chart_type
  const renderChart = () => {
    switch (settings.chart_type) {
      case 'status':
        return <StatusChart data={statusCounts} />;
      case 'type':
        return <TypeChart data={typeCounts} />;
      case 'region':
        return <RegionChart data={regionCounts} />;
      case 'priority':
        return <PriorityChart data={priorityCounts} />;
      case 'trend':
        return <TrendChart incidents={incidents} days={settings.days || 30} />;
    }
  };
  
  return (
    <section className="py-16">
      <div className="container-app">
        {title && <h2>...</h2>}
        <div className="max-w-4xl mx-auto">
          {renderChart()}
        </div>
      </div>
    </section>
  );
}
```

---

## Editor Components

### QuickActionsEditor.tsx

- Add/remove/reorder action cards
- Icon picker dropdown (common Lucide icons)
- English/Somali tabs for title and description
- Link field for each action
- Column count selector (2-4)
- Style selector (cards/minimal/outlined)

### RecentNewsEditor.tsx

- Article count slider (3-12)
- Category dropdown (from categories table)
- Layout selector (grid/list/featured)
- Toggle switches for images, excerpts, dates
- Optional CTA text and link fields

### IncidentChartEditor.tsx

- Chart type dropdown (status/type/region/priority/trend)
- Title field with localization
- Days selector for trend chart
- Height input
- Legend toggle

---

## PageBuilder.tsx Updates

Add to `SECTION_TYPES` array:

```typescript
{ value: "quickactions", label: "Quick Actions", icon: <Grid className="h-4 w-4" /> },
{ value: "recentnews", label: "Recent News", icon: <Newspaper className="h-4 w-4" /> },
{ value: "incidentchart", label: "Incident Chart", icon: <BarChart2 className="h-4 w-4" /> },
```

Add editor cases in `renderSettingsEditor()`:

```typescript
case "quickactions":
  return <QuickActionsEditor settings={settings} onUpdate={updateSettings} />;
case "recentnews":
  return <RecentNewsEditor settings={settings} onUpdate={updateSettings} />;
case "incidentchart":
  return <IncidentChartEditor settings={settings} onUpdate={updateSettings} />;
```

---

## Security Considerations

### Incident Chart Section

The chart section will need appropriate RLS handling:

**Option A: Public Summary View (Recommended)**
- Create a database view or function that returns only aggregate counts
- No individual incident data exposed to public
- Shows general statistics without PII

**Option B: Admin-Only Section**
- Chart sections only visible when user is authenticated
- Section renders placeholder for public visitors
- Full data available for admin users

I recommend **Option A** for transparency, showing aggregate data like:
- Total incidents by status
- Incidents by region (counts only)
- Daily trend (counts only)

No incident titles, descriptions, or reporter information would be exposed.

---

## Database Considerations

No schema changes required. All settings stored in existing `settings` JSONB column of `page_sections` table.

For public incident chart access, we may need to:
1. Use the existing `incidents_public` view
2. Or create aggregate-only functions that return counts

---

## Localization

All new sections follow the established pattern:
- `title` / `title_so` for section titles
- Individual items have `_so` variants
- Editors use English/Somali tabs
- Rendering uses `useLanguage()` context

---

## Summary

| Feature | Section Type | Data Source |
|---------|--------------|-------------|
| Quick Action Cards | `quickactions` | Admin-configured |
| Recent News Feed | `recentnews` | `content_items` |
| Status Distribution | `incidentchart` (status) | `incidents` |
| Incidents by Type | `incidentchart` (type) | `incidents` |
| Incidents by Region | `incidentchart` (region) | `incidents` |
| Priority Breakdown | `incidentchart` (priority) | `incidents` |
| 30-Day Trend | `incidentchart` (trend) | `incidents` |

This implementation:
- Adds 3 new section types to the Page Builder
- Reuses existing chart components from the admin dashboard
- Supports full English/Somali localization
- Requires no database schema changes
- Follows established patterns for consistency
- Provides admins full control over page content

