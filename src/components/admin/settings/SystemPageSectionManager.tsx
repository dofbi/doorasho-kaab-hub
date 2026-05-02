import { useState } from "react";
import { 
  Plus, 
  Trash2, 
  GripVertical, 
  Eye, 
  EyeOff, 
  ChevronDown,
  ChevronUp,
  Loader2,
  LayoutGrid,
  Users,
  Star,
  BarChart2,
  HelpCircle,
  Clock,
  DollarSign,
  Image,
  Grid3X3,
  Timer,
  Phone,
  ImageIcon,
  Zap,
  Newspaper,
  PieChart,
  FileDown,
  CheckSquare,
  Video,
  Film,
  CalendarDays,
  CalendarRange,
  Images,
  MapPin,
  Award,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  useSystemPageSections, 
  useCreateSystemPageSection,
  useUpdateSystemPageSection,
  useDeleteSystemPageSection,
  useReorderSystemPageSections,
  SYSTEM_PAGE_SLUGS,
  type SystemPageKey,
} from "@/hooks/useSystemPageSections";
import type { PageSection } from "@/hooks/usePages";
import type { Json } from "@/integrations/supabase/types";

// Import section editors
import {
  TestimonialsEditor,
  TeamEditor,
  FeaturesEditor,
  StatsEditor,
  AccordionEditor,
  TimelineEditor,
  PricingEditor,
  LogoCarouselEditor,
  CardGridEditor,
  CountdownEditor,
  ContactInfoEditor,
  ImageTextEditor,
  QuickActionsEditor,
  RecentNewsEditor,
  IncidentChartEditor,
  DocumentsEditor,
  ChecklistEditor,
  FeaturedVideosEditor,
  VideoGridEditor,
  EventsCarouselEditor,
  EventsGridEditor,
  ImageGalleryEditor,
  PollingStationFinderEditor,
  AmbassadorsArchiveEditor,
} from "@/components/admin/section-editors";

const SECTION_TYPES = [
  { value: "features", label: "Features Grid", icon: LayoutGrid },
  { value: "stats", label: "Statistics", icon: BarChart2 },
  { value: "testimonials", label: "Testimonials", icon: Star },
  { value: "team", label: "Team Members", icon: Users },
  { value: "accordion", label: "FAQ / Accordion", icon: HelpCircle },
  { value: "timeline", label: "Timeline", icon: Clock },
  { value: "pricing", label: "Pricing", icon: DollarSign },
  { value: "logocarousel", label: "Logo Carousel", icon: Image },
  { value: "cardgrid", label: "Card Grid", icon: Grid3X3 },
  { value: "countdown", label: "Countdown", icon: Timer },
  { value: "contactinfo", label: "Contact Info", icon: Phone },
  { value: "imagetext", label: "Image + Text", icon: ImageIcon },
  { value: "quickactions", label: "Quick Actions", icon: Zap },
  { value: "recentnews", label: "Recent News", icon: Newspaper },
  { value: "incidentchart", label: "Incident Chart", icon: PieChart },
  { value: "documents", label: "Downloadable Documents", icon: FileDown },
  { value: "checklist", label: "Checklist", icon: CheckSquare },
  { value: "featured_videos", label: "Featured Videos Carousel", icon: Video },
  { value: "video_grid", label: "Video Grid", icon: Film },
  { value: "events_carousel", label: "Events Carousel", icon: CalendarDays },
  { value: "events_grid", label: "Events Grid", icon: CalendarRange },
  { value: "image_gallery", label: "Image Gallery", icon: Images },
  { value: "polling_station_finder", label: "Polling Station Finder", icon: MapPin },
  { value: "ambassadors_archive", label: "Ambassadors Archive", icon: Award },
];

interface SystemPageSectionManagerProps {
  pageKey: SystemPageKey;
}

export function SystemPageSectionManager({ pageKey }: SystemPageSectionManagerProps) {
  const systemSlug = SYSTEM_PAGE_SLUGS[pageKey];
  const { data: sections = [], isLoading, pageId } = useSystemPageSections(systemSlug);
  const createSection = useCreateSystemPageSection();
  const updateSection = useUpdateSystemPageSection();
  const deleteSection = useDeleteSystemPageSection();
  const reorderSections = useReorderSystemPageSections();

  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [newSectionType, setNewSectionType] = useState<string>("");

  const handleAddSection = async () => {
    if (!pageId || !newSectionType) return;

    const maxSortOrder = sections.length > 0 
      ? Math.max(...sections.map(s => s.sort_order)) + 1 
      : 0;

    await createSection.mutateAsync({
      page_id: pageId,
      section_type: newSectionType,
      title: `New ${SECTION_TYPES.find(t => t.value === newSectionType)?.label || "Section"}`,
      sort_order: maxSortOrder,
      is_visible: true,
      settings: {},
    });

    setNewSectionType("");
  };

  const handleToggleVisibility = async (section: PageSection) => {
    await updateSection.mutateAsync({
      id: section.id,
      is_visible: !section.is_visible,
    });
  };

  const handleDeleteSection = async (sectionId: string) => {
    if (!pageId) return;
    await deleteSection.mutateAsync({ id: sectionId, pageId });
    if (expandedSection === sectionId) {
      setExpandedSection(null);
    }
  };

  const handleMoveSection = async (index: number, direction: "up" | "down") => {
    if (!pageId) return;
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= sections.length) return;

    const reorderedSections = [...sections];
    const [movedSection] = reorderedSections.splice(index, 1);
    reorderedSections.splice(newIndex, 0, movedSection);

    const updates = reorderedSections.map((s, i) => ({ id: s.id, sort_order: i }));
    await reorderSections.mutateAsync({ pageId, sections: updates });
  };

  const updateSettings = (sectionId: string, key: string, value: unknown) => {
    const section = sections.find(s => s.id === sectionId);
    if (!section) return;
    const currentSettings = (section.settings as Record<string, unknown>) || {};
    updateSection.mutateAsync({ 
      id: sectionId, 
      settings: { ...currentSettings, [key]: value } as Json 
    });
  };

  const handleUpdateSection = async (sectionId: string, updates: Partial<PageSection>) => {
    await updateSection.mutateAsync({ id: sectionId, ...updates });
  };

  const renderSectionEditor = (section: PageSection) => {
    const settings = (section.settings as Record<string, unknown>) || {};
    const update = (key: string, value: unknown) => updateSettings(section.id, key, value);

    switch (section.section_type) {
      case "testimonials":
        return (
          <TestimonialsEditor
            testimonials={(settings.testimonials as Array<{ quote: string; author: string; role?: string; image?: string }>) || []}
            onChange={(testimonials) => update("testimonials", testimonials)}
          />
        );
      case "team":
        return (
          <TeamEditor
            members={(settings.members as Array<{ name: string; role: string; image?: string; bio?: string }>) || []}
            onChange={(members) => update("members", members)}
          />
        );
      case "features":
        return (
          <FeaturesEditor
            features={(settings.features as Array<{ title: string; description: string; icon?: string }>) || []}
            onChange={(features) => update("features", features)}
          />
        );
      case "stats":
        return (
          <StatsEditor
            stats={(settings.stats as Array<{ value: string; label: string }>) || []}
            onChange={(stats) => update("stats", stats)}
          />
        );
      case "accordion":
        return (
          <AccordionEditor
            items={(settings.items as Array<{ question: string; question_so?: string; answer: string; answer_so?: string }>) || []}
            onChange={(items) => update("items", items)}
            allowMultiple={(settings.allow_multiple as boolean) || false}
            onAllowMultipleChange={(value) => update("allow_multiple", value)}
          />
        );
      case "timeline":
        return (
          <TimelineEditor
            events={(settings.events as Array<{ date: string; title: string; description: string; icon?: string }>) || []}
            onChange={(events) => update("events", events)}
            layout={(settings.layout as 'vertical' | 'horizontal') || 'vertical'}
            onLayoutChange={(layout) => update("layout", layout)}
          />
        );
      case "pricing":
        return (
          <PricingEditor
            tiers={(settings.tiers as Array<{ name: string; price: string; description: string; features: string[]; button_text: string; button_link: string; is_featured?: boolean }>) || []}
            onChange={(tiers) => update("tiers", tiers)}
          />
        );
      case "logocarousel":
        return (
          <LogoCarouselEditor
            logos={(settings.logos as Array<{ url: string; alt: string; link?: string }>) || []}
            onChange={(logos) => update("logos", logos)}
            grayscale={(settings.grayscale as boolean) || false}
            onGrayscaleChange={(value) => update("grayscale", value)}
          />
        );
      case "cardgrid":
        return (
          <CardGridEditor
            cards={(settings.cards as Array<{ title: string; description: string; image?: string; link?: string }>) || []}
            onChange={(cards) => update("cards", cards)}
            columns={(settings.columns as number) || 3}
            onColumnsChange={(columns) => update("columns", columns)}
            cardStyle={(settings.card_style as 'shadow' | 'border' | 'flat') || 'shadow'}
            onCardStyleChange={(style) => update("card_style", style)}
          />
        );
      case "countdown":
        return (
          <CountdownEditor
            targetDate={(settings.target_date as string) || ""}
            onTargetDateChange={(date) => update("target_date", date)}
            eventName={(settings.event_name as string) || ""}
            eventNameSo={(settings.event_name_so as string) || ""}
            onEventNameChange={(name) => update("event_name", name)}
            onEventNameSoChange={(name) => update("event_name_so", name)}
            showSeconds={(settings.show_seconds as boolean) !== false}
            onShowSecondsChange={(show) => update("show_seconds", show)}
          />
        );
      case "contactinfo":
        return (
          <ContactInfoEditor
            email={(settings.email as string) || ""}
            onEmailChange={(value) => update("email", value)}
            phone={(settings.phone as string) || ""}
            onPhoneChange={(value) => update("phone", value)}
            address={(settings.address as string) || ""}
            onAddressChange={(value) => update("address", value)}
            addressSo={(settings.address_so as string) || ""}
            onAddressSoChange={(value) => update("address_so", value)}
            hours={(settings.hours as string) || ""}
            onHoursChange={(value) => update("hours", value)}
            hoursSo={(settings.hours_so as string) || ""}
            onHoursSoChange={(value) => update("hours_so", value)}
            website={(settings.website as string) || ""}
            onWebsiteChange={(value) => update("website", value)}
            mapEmbedUrl={(settings.map_embed_url as string) || ""}
            onMapEmbedUrlChange={(value) => update("map_embed_url", value)}
            layout={(settings.layout as 'side-by-side' | 'stacked') || 'side-by-side'}
            onLayoutChange={(layout) => update("layout", layout)}
          />
        );
      case "imagetext":
        return (
          <ImageTextEditor
            imageUrl={(settings.image_url as string) || ""}
            onImageUrlChange={(value) => update("image_url", value)}
            imageAlt={(settings.image_alt as string) || ""}
            onImageAltChange={(value) => update("image_alt", value)}
            imageAltSo={(settings.image_alt_so as string) || ""}
            onImageAltSoChange={(value) => update("image_alt_so", value)}
            imagePosition={(settings.image_position as 'left' | 'right') || 'left'}
            onImagePositionChange={(value) => update("image_position", value)}
            buttonText={(settings.button_text as string) || ""}
            onButtonTextChange={(value) => update("button_text", value)}
            buttonTextSo={(settings.button_text_so as string) || ""}
            onButtonTextSoChange={(value) => update("button_text_so", value)}
            buttonLink={(settings.button_link as string) || ""}
            onButtonLinkChange={(value) => update("button_link", value)}
          />
        );
      case "quickactions":
        return (
          <QuickActionsEditor
            actions={(settings.actions as Array<{ icon: string; title: string; title_so?: string; description?: string; description_so?: string; link: string; color?: string }>) || []}
            onChange={(actions) => update("actions", actions)}
            columns={(settings.columns as 2 | 3 | 4) || 3}
            onColumnsChange={(columns) => update("columns", columns)}
            style={(settings.style as 'cards' | 'minimal' | 'outlined') || 'cards'}
            onStyleChange={(style) => update("style", style)}
          />
        );
      case "recentnews":
        return (
          <RecentNewsEditor
            count={(settings.count as number) || 6}
            onCountChange={(count) => update("count", count)}
            category={(settings.category as string) || ""}
            onCategoryChange={(category) => update("category", category)}
            layout={(settings.layout as 'grid' | 'list' | 'featured') || 'grid'}
            onLayoutChange={(layout) => update("layout", layout)}
            columns={(settings.columns as 1 | 2 | 3 | 4 | 5 | 6) || 3}
            onColumnsChange={(columns) => update("columns", columns)}
            showImages={(settings.show_images as boolean) !== false}
            onShowImagesChange={(show) => update("show_images", show)}
            showExcerpt={(settings.show_excerpt as boolean) !== false}
            onShowExcerptChange={(show) => update("show_excerpt", show)}
            showDate={(settings.show_date as boolean) !== false}
            onShowDateChange={(show) => update("show_date", show)}
            ctaText={(settings.cta_text as string) || ""}
            onCtaTextChange={(text) => update("cta_text", text)}
            ctaTextSo={(settings.cta_text_so as string) || ""}
            onCtaTextSoChange={(text) => update("cta_text_so", text)}
            ctaLink={(settings.cta_link as string) || ""}
            onCtaLinkChange={(link) => update("cta_link", link)}
          />
        );
      case "incidentchart":
        return (
          <IncidentChartEditor
            chartType={(settings.chart_type as 'status' | 'type' | 'region' | 'priority' | 'trend') || 'status'}
            onChartTypeChange={(type) => update("chart_type", type)}
            days={(settings.days as number) || 30}
            onDaysChange={(days) => update("days", days)}
            height={(settings.height as number) || 300}
            onHeightChange={(height) => update("height", height)}
            showLegend={(settings.show_legend as boolean) !== false}
            onShowLegendChange={(show) => update("show_legend", show)}
          />
        );
      case "documents":
        return (
          <DocumentsEditor
            documents={(settings.documents as Array<{ title: string; title_so?: string; description?: string; description_so?: string; file_url: string; file_type?: string; file_size?: string; source?: string; source_so?: string; source_url?: string; updated_date?: string }>) || []}
            onChange={(documents) => update("documents", documents)}
            layout={(settings.layout as 'grid' | 'list' | 'cards') || 'grid'}
            onLayoutChange={(layout) => update("layout", layout)}
            columns={(settings.columns as number) || 3}
            onColumnsChange={(columns) => update("columns", columns)}
            showDescription={(settings.show_description as boolean) !== false}
            onShowDescriptionChange={(show) => update("show_description", show)}
            showFileSize={(settings.show_file_size as boolean) !== false}
            onShowFileSizeChange={(show) => update("show_file_size", show)}
            showSource={(settings.show_source as boolean) !== false}
            onShowSourceChange={(show) => update("show_source", show)}
            showUpdatedDate={(settings.show_updated_date as boolean) !== false}
            onShowUpdatedDateChange={(show) => update("show_updated_date", show)}
          />
        );
      case "checklist":
        return (
          <ChecklistEditor
            items={(settings.items as Array<{ text: string; text_so?: string; description?: string; description_so?: string; is_required?: boolean }>) || []}
            onChange={(items) => update("items", items)}
            style={(settings.style as 'checkbox' | 'numbered' | 'bullets') || 'checkbox'}
            onStyleChange={(style) => update("style", style)}
            columns={(settings.columns as number) || 1}
            onColumnsChange={(columns) => update("columns", columns)}
            showProgress={(settings.show_progress as boolean) || false}
            onShowProgressChange={(show) => update("show_progress", show)}
            allowInteraction={(settings.allow_interaction as boolean) !== false}
            onAllowInteractionChange={(allow) => update("allow_interaction", allow)}
          />
        );
      case "featured_videos":
        return (
          <FeaturedVideosEditor
            videos={(settings.videos as Array<{ title: string; title_so?: string; thumbnail?: string; video_url: string; date?: string; duration?: string }>) || []}
            onChange={(videos) => update("videos", videos)}
          />
        );
      case "video_grid":
        return (
          <VideoGridEditor
            videos={(settings.videos as Array<{ title: string; title_so?: string; thumbnail?: string; video_url: string; date?: string; duration?: string }>) || []}
            onChange={(videos) => update("videos", videos)}
            columns={(settings.columns as 2 | 3 | 4) || 3}
            onColumnsChange={(columns) => update("columns", columns)}
          />
        );
      case "events_carousel":
        return (
          <EventsCarouselEditor
            events={(settings.events as Array<{ title: string; title_so?: string; image?: string; date: string; time?: string; location?: string; location_so?: string; link?: string }>) || []}
            onChange={(events) => update("events", events)}
          />
        );
      case "events_grid":
        return (
          <EventsGridEditor
            events={(settings.events as Array<{ title: string; title_so?: string; image?: string; date: string; time?: string; location?: string; location_so?: string; link?: string }>) || []}
            onChange={(events) => update("events", events)}
            columns={(settings.columns as 2 | 3 | 4) || 3}
            onColumnsChange={(columns) => update("columns", columns)}
            showTabs={(settings.show_tabs as boolean) !== false}
            onShowTabsChange={(v) => update("show_tabs", v)}
          />
        );
      case "image_gallery":
        return (
          <ImageGalleryEditor
            images={(settings.images as Array<{ src: string; alt?: string; alt_so?: string; caption?: string; caption_so?: string }>) || []}
            onChange={(images) => update("images", images)}
            columns={(settings.columns as 2 | 3 | 4) || 3}
            onColumnsChange={(columns) => update("columns", columns)}
            layout={(settings.layout as "grid" | "masonry") || "grid"}
            onLayoutChange={(v) => update("layout", v)}
          />
        );
      case "polling_station_finder":
        return (
          <PollingStationFinderEditor
            defaultView={(settings.default_view as "list" | "map") || "list"}
            onDefaultViewChange={(v) => update("default_view", v)}
            showFilters={settings.show_filters !== false}
            onShowFiltersChange={(v) => update("show_filters", v)}
            showSearch={settings.show_search !== false}
            onShowSearchChange={(v) => update("show_search", v)}
            showGps={settings.show_gps !== false}
            onShowGpsChange={(v) => update("show_gps", v)}
            showDistance={settings.show_distance !== false}
            onShowDistanceChange={(v) => update("show_distance", v)}
            maxTopItems={(settings.max_top_items as number) || 5}
            onMaxTopItemsChange={(v) => update("max_top_items", v)}
            mapHeight={(settings.map_height as number) || 500}
            onMapHeightChange={(v) => update("map_height", v)}
            defaultZoom={(settings.default_zoom as number) || 10}
            onDefaultZoomChange={(v) => update("default_zoom", v)}
          />
        );
      case "ambassadors_archive":
        return (
          <AmbassadorsArchiveEditor
            limit={(settings.limit as number) || 8}
            onLimitChange={(v) => update("limit", v)}
            columns={(settings.columns as 2 | 3 | 4) || 4}
            onColumnsChange={(v) => update("columns", v)}
            showSearch={(settings.show_search as boolean) || false}
            onShowSearchChange={(v) => update("show_search", v)}
            showRegionFilter={(settings.show_region_filter as boolean) || false}
            onShowRegionFilterChange={(v) => update("show_region_filter", v)}
            showViewAll={(settings.show_view_all as boolean) !== false}
            onShowViewAllChange={(v) => update("show_view_all", v)}
            viewAllLabel={(settings.view_all_label as string) || ""}
            onViewAllLabelChange={(v) => update("view_all_label", v)}
            viewAllLabelSo={(settings.view_all_label_so as string) || ""}
            onViewAllLabelSoChange={(v) => update("view_all_label_so", v)}
          />
        );
      default:
        return <p className="text-muted-foreground text-sm">No editor available for this section type.</p>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <LayoutGrid className="h-4 w-4" />
          Additional Sections
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add Section */}
        <div className="flex gap-2">
          <Select value={newSectionType} onValueChange={setNewSectionType}>
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Select section type to add..." />
            </SelectTrigger>
            <SelectContent>
              {SECTION_TYPES.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  <div className="flex items-center gap-2">
                    <type.icon className="h-4 w-4" />
                    {type.label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button 
            onClick={handleAddSection} 
            disabled={!newSectionType || createSection.isPending}
          >
            {createSection.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Sections List */}
        {sections.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No additional sections added yet. Add sections above to customize this page.
          </p>
        ) : (
          <div className="space-y-2">
            {sections.map((section, index) => {
              const sectionType = SECTION_TYPES.find(t => t.value === section.section_type);
              const Icon = sectionType?.icon || LayoutGrid;
              const isExpanded = expandedSection === section.id;

              return (
                <div 
                  key={section.id} 
                  className="border rounded-lg bg-card"
                >
                  {/* Section Header */}
                  <div className="flex items-center gap-2 p-3">
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                    <Icon className="h-4 w-4 text-primary" />
                    <span className="flex-1 font-medium text-sm">
                      {section.title || sectionType?.label || section.section_type}
                    </span>
                    
                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleMoveSection(index, "up")}
                        disabled={index === 0}
                      >
                        <ChevronUp className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleMoveSection(index, "down")}
                        disabled={index === sections.length - 1}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleToggleVisibility(section)}
                      >
                        {section.is_visible ? (
                          <Eye className="h-4 w-4" />
                        ) : (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setExpandedSection(isExpanded ? null : section.id)}
                      >
                        <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Section</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete this section? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteSection(section.id)}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>

                  {/* Expanded Editor */}
                  {isExpanded && (
                    <div className="border-t p-4 bg-muted/30">
                      {/* Title Fields */}
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Title (English)</label>
                          <input
                            type="text"
                            className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                            value={section.title || ""}
                            onChange={(e) => handleUpdateSection(section.id, { title: e.target.value })}
                            placeholder="Section title"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Title (Somali)</label>
                          <input
                            type="text"
                            className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                            value={section.title_so || ""}
                            onChange={(e) => handleUpdateSection(section.id, { title_so: e.target.value })}
                            placeholder="Cinwaanka qaybta"
                          />
                        </div>
                      </div>
                      
                      {/* Section-specific editor */}
                      {renderSectionEditor(section)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
