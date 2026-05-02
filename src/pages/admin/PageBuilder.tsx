import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Reorder, useDragControls } from "framer-motion";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { 
  ArrowLeft, 
  Save, 
  Loader2, 
  Plus, 
  Trash2, 
  GripVertical,
  Eye,
  EyeOff,
  ExternalLink,
  Layout,
  Type,
  Image,
  Video,
  MousePointer,
  Quote,
  Users,
  Sparkles,
  BarChart3,
  HelpCircle,
  DollarSign,
  Clock,
  Building2,
  LayoutGrid,
  Timer,
  Phone,
  ImageIcon,
  Grid3X3,
  Newspaper,
  PieChart,
  FileDown,
  CheckSquare,
  MessageSquare,
  Film,
  PlaySquare,
  CalendarRange,
  CalendarDays,
  Images,
} from "lucide-react";
import { 
  usePage, 
  useUpdatePage, 
  usePageSections, 
  useCreatePageSection, 
  useUpdatePageSection, 
  useDeletePageSection,
  useReorderPageSections,
  type PageSection,
} from "@/hooks/usePages";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { SectionWidgetManager } from "@/components/admin/SectionWidgetManager";
import { PagePreview } from "@/components/admin/PagePreview";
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
  ContactFormEditor,
  FeaturedVideosEditor,
  VideoGridEditor,
  EventsCarouselEditor,
  EventsGridEditor,
  ImageGalleryEditor,
} from "@/components/admin/section-editors";
import type { Json } from "@/integrations/supabase/types";

const SECTION_TYPES = [
  { value: "hero", label: "Hero Section", icon: <Layout className="h-4 w-4" /> },
  { value: "content", label: "Content Block", icon: <Type className="h-4 w-4" /> },
  { value: "cta", label: "Call to Action", icon: <MousePointer className="h-4 w-4" /> },
  { value: "gallery", label: "Image Gallery", icon: <Image className="h-4 w-4" /> },
  { value: "video", label: "Video Embed", icon: <Video className="h-4 w-4" /> },
  { value: "testimonials", label: "Testimonials", icon: <Quote className="h-4 w-4" /> },
  { value: "team", label: "Team Members", icon: <Users className="h-4 w-4" /> },
  { value: "features", label: "Features Grid", icon: <Sparkles className="h-4 w-4" /> },
  { value: "stats", label: "Statistics", icon: <BarChart3 className="h-4 w-4" /> },
  { value: "accordion", label: "FAQ/Accordion", icon: <HelpCircle className="h-4 w-4" /> },
  { value: "timeline", label: "Timeline", icon: <Clock className="h-4 w-4" /> },
  { value: "pricing", label: "Pricing Table", icon: <DollarSign className="h-4 w-4" /> },
  { value: "logos", label: "Logo Carousel", icon: <Building2 className="h-4 w-4" /> },
  { value: "cards", label: "Card Grid", icon: <LayoutGrid className="h-4 w-4" /> },
  { value: "countdown", label: "Countdown Timer", icon: <Timer className="h-4 w-4" /> },
  { value: "contact", label: "Contact Info", icon: <Phone className="h-4 w-4" /> },
  { value: "imagetext", label: "Image + Text", icon: <ImageIcon className="h-4 w-4" /> },
  { value: "quickactions", label: "Quick Actions", icon: <Grid3X3 className="h-4 w-4" /> },
  { value: "recentnews", label: "Recent News", icon: <Newspaper className="h-4 w-4" /> },
  { value: "incidentchart", label: "Incident Chart", icon: <PieChart className="h-4 w-4" /> },
  { value: "documents", label: "Downloadable Documents", icon: <FileDown className="h-4 w-4" /> },
  { value: "checklist", label: "Checklist", icon: <CheckSquare className="h-4 w-4" /> },
  { value: "contactform", label: "Contact Form", icon: <MessageSquare className="h-4 w-4" /> },
  { value: "featured_videos", label: "Featured Videos Carousel", icon: <Film className="h-4 w-4" /> },
  { value: "video_grid", label: "Video Grid", icon: <PlaySquare className="h-4 w-4" /> },
  { value: "events_carousel", label: "Events Carousel", icon: <CalendarRange className="h-4 w-4" /> },
  { value: "events_grid", label: "Events Grid", icon: <CalendarDays className="h-4 w-4" /> },
  { value: "image_gallery", label: "Image Gallery", icon: <Images className="h-4 w-4" /> },
];

interface SectionEditorProps {
  section: PageSection;
  pageId: string;
  onUpdate: (updates: Partial<PageSection>) => void;
  onDelete: () => void;
  dragControls: ReturnType<typeof useDragControls>;
}

function SectionEditor({ section, pageId, onUpdate, onDelete, dragControls }: SectionEditorProps) {
  const settings = (section.settings as Record<string, unknown>) || {};

  const updateSettings = (key: string, value: unknown) => {
    onUpdate({ settings: { ...settings, [key]: value } as Json });
  };

  const renderSettingsEditor = () => {
    switch (section.section_type) {
      case "hero": {
        const heroStyle = (settings.hero_style as string) || (settings.background_image ? "image" : "gradient");
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Hero Style</Label>
              <Select
                value={heroStyle}
                onValueChange={(value) => updateSettings("hero_style", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gradient">Gradient (Primary, left-aligned)</SelectItem>
                  <SelectItem value="image">Background Image (centered)</SelectItem>
                  <SelectItem value="color">Solid Color (centered)</SelectItem>
                  <SelectItem value="clean">Clean (minimal, left-aligned)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Choose a preset visual style for this hero section.
              </p>
            </div>
            {heroStyle === "image" && (
              <div className="space-y-2">
                <Label>Background Image URL</Label>
                <Input
                  value={(settings.background_image as string) || ""}
                  onChange={(e) => updateSettings("background_image", e.target.value)}
                  placeholder="https://..."
                />
              </div>
            )}
            {(heroStyle === "image" || heroStyle === "color") && (
              <div className="space-y-2">
                <Label>Background Color</Label>
                <Input
                  type="color"
                  value={(settings.background_color as string) || "#1e40af"}
                  onChange={(e) => updateSettings("background_color", e.target.value)}
                  className="w-20 h-10"
                />
              </div>
            )}
            {heroStyle === "gradient" && (
              <div className="space-y-3 rounded-md border p-3">
                <Label className="text-sm font-semibold">Gradient Colors</Label>
                <div className="flex items-end gap-3 flex-wrap">
                  <div className="space-y-1">
                    <Label className="text-xs">From</Label>
                    <Input
                      type="color"
                      value={(settings.gradient_from as string) || "#1e40af"}
                      onChange={(e) => updateSettings("gradient_from", e.target.value)}
                      className="w-16 h-10"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">To</Label>
                    <Input
                      type="color"
                      value={(settings.gradient_to as string) || "#3b82f6"}
                      onChange={(e) => updateSettings("gradient_to", e.target.value)}
                      className="w-16 h-10"
                    />
                  </div>
                  <div className="space-y-1 flex-1 min-w-[140px]">
                    <Label className="text-xs">Direction</Label>
                    <Select
                      value={(settings.gradient_direction as string) || "r"}
                      onValueChange={(v) => updateSettings("gradient_direction", v)}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="r">Left → Right</SelectItem>
                        <SelectItem value="br">Top-Left → Bottom-Right</SelectItem>
                        <SelectItem value="b">Top → Bottom</SelectItem>
                        <SelectItem value="tr">Bottom-Left → Top-Right</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">From color position</Label>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {(settings.gradient_from_position as number) ?? 0}%
                      </span>
                    </div>
                    <Slider
                      min={0}
                      max={100}
                      step={1}
                      value={[(settings.gradient_from_position as number) ?? 0]}
                      onValueChange={([v]) => updateSettings("gradient_from_position", v)}
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">To color position</Label>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {(settings.gradient_to_position as number) ?? 100}%
                      </span>
                    </div>
                    <Slider
                      min={0}
                      max={100}
                      step={1}
                      value={[(settings.gradient_to_position as number) ?? 100]}
                      onValueChange={([v]) => updateSettings("gradient_to_position", v)}
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">From color opacity</Label>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {(settings.gradient_from_opacity as number) ?? 100}%
                      </span>
                    </div>
                    <Slider
                      min={0}
                      max={100}
                      step={1}
                      value={[(settings.gradient_from_opacity as number) ?? 100]}
                      onValueChange={([v]) => updateSettings("gradient_from_opacity", v)}
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">To color opacity</Label>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {(settings.gradient_to_opacity as number) ?? 100}%
                      </span>
                    </div>
                    <Slider
                      min={0}
                      max={100}
                      step={1}
                      value={[(settings.gradient_to_opacity as number) ?? 100]}
                      onValueChange={([v]) => updateSettings("gradient_to_opacity", v)}
                    />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">Leave defaults for the theme's primary color. Adjust positions to shift the blend point.</p>
              </div>
            )}
            <Tabs defaultValue="english" className="w-full">
              <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                <TabsTrigger value="english">English</TabsTrigger>
                <TabsTrigger value="somali">Somali</TabsTrigger>
              </TabsList>
              <TabsContent value="english" className="mt-3">
                <div className="space-y-2">
                  <Label>CTA Button Text</Label>
                  <Input
                    value={(settings.cta_text as string) || ""}
                    onChange={(e) => updateSettings("cta_text", e.target.value)}
                    placeholder="Get Started"
                  />
                </div>
              </TabsContent>
              <TabsContent value="somali" className="mt-3">
                <div className="space-y-2">
                  <Label>CTA Button Text (Somali)</Label>
                  <Input
                    value={(settings.cta_text_so as string) || ""}
                    onChange={(e) => updateSettings("cta_text_so", e.target.value)}
                    placeholder="Bilow"
                  />
                </div>
              </TabsContent>
            </Tabs>
            <div className="space-y-2">
              <Label>CTA Button Link</Label>
              <Input
                value={(settings.cta_link as string) || ""}
                onChange={(e) => updateSettings("cta_link", e.target.value)}
                placeholder="/learn"
              />
            </div>
          </div>
        );
      }
      case "cta":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Background Color</Label>
              <Input
                type="color"
                value={(settings.background_color as string) || "#0066cc"}
                onChange={(e) => updateSettings("background_color", e.target.value)}
                className="w-20 h-10"
              />
            </div>
            <Tabs defaultValue="english" className="w-full">
              <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                <TabsTrigger value="english">English</TabsTrigger>
                <TabsTrigger value="somali">Somali</TabsTrigger>
              </TabsList>
              <TabsContent value="english" className="mt-3">
                <div className="space-y-2">
                  <Label>Button Text</Label>
                  <Input
                    value={(settings.button_text as string) || ""}
                    onChange={(e) => updateSettings("button_text", e.target.value)}
                    placeholder="Learn More"
                  />
                </div>
              </TabsContent>
              <TabsContent value="somali" className="mt-3">
                <div className="space-y-2">
                  <Label>Button Text (Somali)</Label>
                  <Input
                    value={(settings.button_text_so as string) || ""}
                    onChange={(e) => updateSettings("button_text_so", e.target.value)}
                    placeholder="Baro Wax Badan"
                  />
                </div>
              </TabsContent>
            </Tabs>
            <div className="space-y-2">
              <Label>Button Link</Label>
              <Input
                value={(settings.button_link as string) || ""}
                onChange={(e) => updateSettings("button_link", e.target.value)}
                placeholder="/contact"
              />
            </div>
          </div>
        );
      case "video":
        return (
          <div className="space-y-2">
            <Label>Video URL (YouTube or Vimeo)</Label>
            <Input
              value={(settings.video_url as string) || ""}
              onChange={(e) => updateSettings("video_url", e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
            />
          </div>
        );
      case "gallery":
        return (
          <div className="space-y-2">
            <Label>Image URLs (one per line)</Label>
            <Textarea
              value={(settings.images as string) || ""}
              onChange={(e) => updateSettings("images", e.target.value)}
              placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
              rows={4}
            />
          </div>
        );
      case "testimonials":
        return (
          <TestimonialsEditor
            testimonials={(settings.testimonials as Array<{ quote: string; author: string; role?: string; image?: string }>) || []}
            onChange={(testimonials) => updateSettings("testimonials", testimonials)}
          />
        );
      case "team":
        return (
          <TeamEditor
            members={(settings.members as Array<{ name: string; role: string; image?: string; bio?: string }>) || []}
            onChange={(members) => updateSettings("members", members)}
          />
        );
      case "features":
        return (
          <FeaturesEditor
            features={(settings.features as Array<{ title: string; description: string; icon?: string }>) || []}
            onChange={(features) => updateSettings("features", features)}
          />
        );
      case "stats":
        return (
          <StatsEditor
            stats={(settings.stats as Array<{ value: string; label: string }>) || []}
            onChange={(stats) => updateSettings("stats", stats)}
          />
        );
      case "accordion":
        return (
          <AccordionEditor
            items={(settings.items as Array<{ question: string; question_so?: string; answer: string; answer_so?: string }>) || []}
            onChange={(items) => updateSettings("items", items)}
            allowMultiple={(settings.allow_multiple as boolean) || false}
            onAllowMultipleChange={(value) => updateSettings("allow_multiple", value)}
          />
        );
      case "timeline":
        return (
          <TimelineEditor
            events={(settings.events as Array<{ date: string; title: string; description: string; icon?: string }>) || []}
            onChange={(events) => updateSettings("events", events)}
            layout={(settings.layout as 'vertical' | 'horizontal') || 'vertical'}
            onLayoutChange={(layout) => updateSettings("layout", layout)}
          />
        );
      case "pricing":
        return (
          <PricingEditor
            tiers={(settings.tiers as Array<{ name: string; price: string; description: string; features: string[]; button_text: string; button_link: string; is_featured?: boolean }>) || []}
            onChange={(tiers) => updateSettings("tiers", tiers)}
          />
        );
      case "logos":
        return (
          <LogoCarouselEditor
            logos={(settings.logos as Array<{ url: string; alt: string; link?: string }>) || []}
            onChange={(logos) => updateSettings("logos", logos)}
            grayscale={(settings.grayscale as boolean) || false}
            onGrayscaleChange={(value) => updateSettings("grayscale", value)}
          />
        );
      case "cards":
        return (
          <CardGridEditor
            cards={(settings.cards as Array<{ title: string; description: string; image?: string; link?: string }>) || []}
            onChange={(cards) => updateSettings("cards", cards)}
            columns={(settings.columns as number) || 3}
            onColumnsChange={(columns) => updateSettings("columns", columns)}
            cardStyle={(settings.card_style as 'shadow' | 'border' | 'flat') || 'shadow'}
            onCardStyleChange={(style) => updateSettings("card_style", style)}
          />
        );
      case "countdown":
        return (
          <CountdownEditor
            targetDate={(settings.target_date as string) || ""}
            onTargetDateChange={(date) => updateSettings("target_date", date)}
            eventName={(settings.event_name as string) || ""}
            eventNameSo={(settings.event_name_so as string) || ""}
            onEventNameChange={(name) => updateSettings("event_name", name)}
            onEventNameSoChange={(name) => updateSettings("event_name_so", name)}
            showSeconds={(settings.show_seconds as boolean) !== false}
            onShowSecondsChange={(show) => updateSettings("show_seconds", show)}
          />
        );
      case "contact":
        return (
          <ContactInfoEditor
            email={(settings.email as string) || ""}
            onEmailChange={(value) => updateSettings("email", value)}
            phone={(settings.phone as string) || ""}
            onPhoneChange={(value) => updateSettings("phone", value)}
            address={(settings.address as string) || ""}
            onAddressChange={(value) => updateSettings("address", value)}
            addressSo={(settings.address_so as string) || ""}
            onAddressSoChange={(value) => updateSettings("address_so", value)}
            hours={(settings.hours as string) || ""}
            onHoursChange={(value) => updateSettings("hours", value)}
            hoursSo={(settings.hours_so as string) || ""}
            onHoursSoChange={(value) => updateSettings("hours_so", value)}
            website={(settings.website as string) || ""}
            onWebsiteChange={(value) => updateSettings("website", value)}
            mapEmbedUrl={(settings.map_embed_url as string) || ""}
            onMapEmbedUrlChange={(value) => updateSettings("map_embed_url", value)}
            layout={(settings.layout as 'side-by-side' | 'stacked') || 'side-by-side'}
            onLayoutChange={(layout) => updateSettings("layout", layout)}
          />
        );
      case "imagetext":
        return (
          <ImageTextEditor
            imageUrl={(settings.image_url as string) || ""}
            onImageUrlChange={(value) => updateSettings("image_url", value)}
            imageAlt={(settings.image_alt as string) || ""}
            onImageAltChange={(value) => updateSettings("image_alt", value)}
            imageAltSo={(settings.image_alt_so as string) || ""}
            onImageAltSoChange={(value) => updateSettings("image_alt_so", value)}
            imagePosition={(settings.image_position as 'left' | 'right') || 'left'}
            onImagePositionChange={(value) => updateSettings("image_position", value)}
            buttonText={(settings.button_text as string) || ""}
            onButtonTextChange={(value) => updateSettings("button_text", value)}
            buttonTextSo={(settings.button_text_so as string) || ""}
            onButtonTextSoChange={(value) => updateSettings("button_text_so", value)}
            buttonLink={(settings.button_link as string) || ""}
            onButtonLinkChange={(value) => updateSettings("button_link", value)}
          />
        );
      case "quickactions":
        return (
          <QuickActionsEditor
            actions={(settings.actions as Array<{ icon: string; title: string; title_so?: string; description?: string; description_so?: string; link: string; color?: string }>) || []}
            onChange={(actions) => updateSettings("actions", actions)}
            columns={(settings.columns as 2 | 3 | 4) || 3}
            onColumnsChange={(columns) => updateSettings("columns", columns)}
            style={(settings.style as 'cards' | 'minimal' | 'outlined') || 'cards'}
            onStyleChange={(style) => updateSettings("style", style)}
          />
        );
      case "recentnews":
        return (
          <RecentNewsEditor
            count={(settings.count as number) || 6}
            onCountChange={(count) => updateSettings("count", count)}
            category={(settings.category as string) || ""}
            onCategoryChange={(category) => updateSettings("category", category)}
            layout={(settings.layout as 'grid' | 'list' | 'featured') || 'grid'}
            onLayoutChange={(layout) => updateSettings("layout", layout)}
            columns={(settings.columns as 1 | 2 | 3 | 4 | 5 | 6) || 3}
            onColumnsChange={(columns) => updateSettings("columns", columns)}
            showImages={(settings.show_images as boolean) !== false}
            onShowImagesChange={(show) => updateSettings("show_images", show)}
            showExcerpt={(settings.show_excerpt as boolean) !== false}
            onShowExcerptChange={(show) => updateSettings("show_excerpt", show)}
            showDate={(settings.show_date as boolean) !== false}
            onShowDateChange={(show) => updateSettings("show_date", show)}
            ctaText={(settings.cta_text as string) || ""}
            onCtaTextChange={(text) => updateSettings("cta_text", text)}
            ctaTextSo={(settings.cta_text_so as string) || ""}
            onCtaTextSoChange={(text) => updateSettings("cta_text_so", text)}
            ctaLink={(settings.cta_link as string) || ""}
            onCtaLinkChange={(link) => updateSettings("cta_link", link)}
          />
        );
      case "incidentchart":
        return (
          <IncidentChartEditor
            chartType={(settings.chart_type as 'status' | 'type' | 'region' | 'priority' | 'trend') || 'status'}
            onChartTypeChange={(type) => updateSettings("chart_type", type)}
            days={(settings.days as number) || 30}
            onDaysChange={(days) => updateSettings("days", days)}
            height={(settings.height as number) || 300}
            onHeightChange={(height) => updateSettings("height", height)}
            showLegend={(settings.show_legend as boolean) !== false}
            onShowLegendChange={(show) => updateSettings("show_legend", show)}
          />
        );
      case "documents":
        return (
          <DocumentsEditor
            documents={(settings.documents as Array<{ title: string; title_so?: string; description?: string; description_so?: string; file_url: string; file_type?: string; file_size?: string; source?: string; source_so?: string; source_url?: string; updated_date?: string }>) || []}
            onChange={(documents) => updateSettings("documents", documents)}
            layout={(settings.layout as 'grid' | 'list' | 'cards') || 'grid'}
            onLayoutChange={(layout) => updateSettings("layout", layout)}
            columns={(settings.columns as number) || 3}
            onColumnsChange={(columns) => updateSettings("columns", columns)}
            showDescription={(settings.show_description as boolean) !== false}
            onShowDescriptionChange={(show) => updateSettings("show_description", show)}
            showFileSize={(settings.show_file_size as boolean) !== false}
            onShowFileSizeChange={(show) => updateSettings("show_file_size", show)}
            showSource={(settings.show_source as boolean) !== false}
            onShowSourceChange={(show) => updateSettings("show_source", show)}
            showUpdatedDate={(settings.show_updated_date as boolean) !== false}
            onShowUpdatedDateChange={(show) => updateSettings("show_updated_date", show)}
          />
        );
      case "checklist":
        return (
          <ChecklistEditor
            items={(settings.items as Array<{ text: string; text_so?: string; description?: string; description_so?: string; is_required?: boolean }>) || []}
            onChange={(items) => updateSettings("items", items)}
            style={(settings.style as 'checkbox' | 'numbered' | 'bullets') || 'checkbox'}
            onStyleChange={(style) => updateSettings("style", style)}
            columns={(settings.columns as number) || 1}
            onColumnsChange={(columns) => updateSettings("columns", columns)}
            showProgress={(settings.show_progress as boolean) || false}
            onShowProgressChange={(show) => updateSettings("show_progress", show)}
            allowInteraction={(settings.allow_interaction as boolean) !== false}
            onAllowInteractionChange={(allow) => updateSettings("allow_interaction", allow)}
          />
        );
      case "contactform":
        return (
          <ContactFormEditor
            phone={(settings.phone as string) || ""}
            onPhoneChange={(value) => updateSettings("phone", value)}
            email={(settings.email as string) || ""}
            onEmailChange={(value) => updateSettings("email", value)}
            address={(settings.address as string) || ""}
            onAddressChange={(value) => updateSettings("address", value)}
            addressSo={(settings.address_so as string) || ""}
            onAddressSoChange={(value) => updateSettings("address_so", value)}
            hours={(settings.hours as string) || ""}
            onHoursChange={(value) => updateSettings("hours", value)}
            hoursSo={(settings.hours_so as string) || ""}
            onHoursSoChange={(value) => updateSettings("hours_so", value)}
            notificationEmail={(settings.notification_email as string) || ""}
            onNotificationEmailChange={(value) => updateSettings("notification_email", value)}
            buttonText={(settings.button_text as string) || ""}
            onButtonTextChange={(value) => updateSettings("button_text", value)}
            buttonTextSo={(settings.button_text_so as string) || ""}
            onButtonTextSoChange={(value) => updateSettings("button_text_so", value)}
          />
        );
      case "featured_videos":
        return (
          <FeaturedVideosEditor
            videos={(settings.videos as Array<{ title: string; title_so?: string; thumbnail?: string; video_url: string; date?: string; duration?: string }>) || []}
            onChange={(videos) => updateSettings("videos", videos)}
          />
        );
      case "video_grid":
        return (
          <VideoGridEditor
            videos={(settings.videos as Array<{ title: string; title_so?: string; thumbnail?: string; video_url: string; date?: string; duration?: string }>) || []}
            onChange={(videos) => updateSettings("videos", videos)}
            columns={(settings.columns as 2 | 3 | 4) || 3}
            onColumnsChange={(c) => updateSettings("columns", c)}
          />
        );
      case "events_carousel":
        return (
          <EventsCarouselEditor
            events={(settings.events as Array<{ title: string; title_so?: string; description?: string; description_so?: string; image?: string; date?: string; time?: string; location?: string; location_so?: string; link?: string }>) || []}
            onChange={(events) => updateSettings("events", events)}
          />
        );
      case "events_grid":
        return (
          <EventsGridEditor
            events={(settings.events as Array<{ title: string; title_so?: string; description?: string; description_so?: string; image?: string; date?: string; time?: string; location?: string; location_so?: string; link?: string }>) || []}
            onChange={(events) => updateSettings("events", events)}
            columns={(settings.columns as 2 | 3 | 4) || 3}
            onColumnsChange={(c) => updateSettings("columns", c)}
            showTabs={(settings.show_tabs as boolean) !== false}
            onShowTabsChange={(v) => updateSettings("show_tabs", v)}
          />
        );
      case "image_gallery":
        return (
          <ImageGalleryEditor
            images={(settings.images as Array<{ src: string; alt?: string; alt_so?: string; caption?: string; caption_so?: string }>) || []}
            onChange={(images) => updateSettings("images", images)}
            columns={(settings.columns as 2 | 3 | 4) || 3}
            onColumnsChange={(c) => updateSettings("columns", c)}
            layout={(settings.layout as "grid" | "masonry") || "grid"}
            onLayoutChange={(l) => updateSettings("layout", l)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="cursor-grab active:cursor-grabbing touch-none"
              onPointerDown={(e) => dragControls.start(e)}
            >
              <GripVertical className="h-5 w-5 text-muted-foreground" />
            </div>
            <Badge variant="outline">
              {SECTION_TYPES.find((t) => t.value === section.section_type)?.label || section.section_type}
            </Badge>
            {!section.is_visible && (
              <Badge variant="secondary">
                <EyeOff className="h-3 w-3 mr-1" />
                Hidden
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onUpdate({ is_visible: !section.is_visible })}
            >
              {section.is_visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Trash2 className="h-4 w-4 text-destructive" />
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
                  <AlertDialogAction
                    onClick={onDelete}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="english">
          <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
            <TabsTrigger value="english">English</TabsTrigger>
            <TabsTrigger value="somali">Somali</TabsTrigger>
          </TabsList>
          <TabsContent value="english" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={section.title || ""}
                onChange={(e) => onUpdate({ title: e.target.value })}
                placeholder="Section title"
              />
            </div>
            {section.section_type === "content" ? (
              <div className="space-y-2">
                <Label>Content</Label>
                <RichTextEditor
                  content={section.content || ""}
                  onChange={(content) => onUpdate({ content })}
                />
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Content</Label>
                <Textarea
                  value={section.content || ""}
                  onChange={(e) => onUpdate({ content: e.target.value })}
                  placeholder="Section content..."
                  rows={3}
                />
              </div>
            )}
          </TabsContent>
          <TabsContent value="somali" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Title (Somali)</Label>
              <Input
                value={section.title_so || ""}
                onChange={(e) => onUpdate({ title_so: e.target.value })}
                placeholder="Cinwaanka qaybta"
              />
            </div>
            {section.section_type === "content" ? (
              <div className="space-y-2">
                <Label>Content (Somali)</Label>
                <RichTextEditor
                  content={section.content_so || ""}
                  onChange={(content) => onUpdate({ content_so: content })}
                />
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Content (Somali)</Label>
                <Textarea
                  value={section.content_so || ""}
                  onChange={(e) => onUpdate({ content_so: e.target.value })}
                  placeholder="Nuxurka qaybta..."
                  rows={3}
                />
              </div>
            )}
          </TabsContent>
        </Tabs>

        {renderSettingsEditor()}

        {/* Widget Manager */}
        <SectionWidgetManager pageId={pageId} sectionId={section.id} />
      </CardContent>
    </Card>
  );
}

// Wrapper component to provide drag controls for each section
function DraggableSectionEditor({ 
  section, 
  pageId,
  onUpdate, 
  onDelete 
}: Omit<SectionEditorProps, 'dragControls'>) {
  const dragControls = useDragControls();
  
  return (
    <Reorder.Item
      value={section}
      id={section.id}
      dragListener={false}
      dragControls={dragControls}
      className="list-none"
    >
      <SectionEditor
        section={section}
        pageId={pageId}
        onUpdate={onUpdate}
        onDelete={onDelete}
        dragControls={dragControls}
      />
    </Reorder.Item>
  );
}

export default function PageBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: page, isLoading: pageLoading } = usePage(id);
  const { data: sections = [], isLoading: sectionsLoading } = usePageSections(id);
  const updatePageMutation = useUpdatePage();
  const createSectionMutation = useCreatePageSection();
  const updateSectionMutation = useUpdatePageSection();
  const deleteSectionMutation = useDeletePageSection();
  const reorderSectionsMutation = useReorderPageSections();

  // Local state for optimistic reordering
  const [orderedSections, setOrderedSections] = useState<PageSection[]>([]);

  // Sync local state with fetched sections
  useEffect(() => {
    if (sections.length > 0) {
      setOrderedSections(sections);
    }
  }, [sections]);

  const [pageData, setPageData] = useState({
    title: "",
    title_so: "",
    slug: "",
    description: "",
    description_so: "",
    meta_title: "",
    meta_description: "",
    is_published: false,
  });

  const [addSectionType, setAddSectionType] = useState("");
  const [isAddSectionOpen, setIsAddSectionOpen] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  useEffect(() => {
    if (page) {
      setPageData({
        title: page.title,
        title_so: page.title_so || "",
        slug: page.slug,
        description: page.description || "",
        description_so: page.description_so || "",
        meta_title: page.meta_title || "",
        meta_description: page.meta_description || "",
        is_published: page.is_published,
      });
    }
  }, [page]);

  const handleSavePage = async () => {
    if (!id) return;
    await updatePageMutation.mutateAsync({
      id,
      ...pageData,
      published_at: pageData.is_published && !page?.is_published ? new Date().toISOString() : page?.published_at,
    });
  };

  const handleAddSection = async () => {
    if (!id || !addSectionType) return;
    await createSectionMutation.mutateAsync({
      page_id: id,
      section_type: addSectionType,
      sort_order: sections.length,
    });
    setAddSectionType("");
    setIsAddSectionOpen(false);
  };

  const handleUpdateSection = async (sectionId: string, updates: Partial<PageSection>) => {
    await updateSectionMutation.mutateAsync({ id: sectionId, ...updates });
  };

  const handleDeleteSection = async (sectionId: string) => {
    if (!id) return;
    await deleteSectionMutation.mutateAsync({ id: sectionId, pageId: id });
  };

  const handleReorder = (newOrder: PageSection[]) => {
    setOrderedSections(newOrder);
    
    // Debounce the save - save after drag ends
    if (!id) return;
    const sectionUpdates = newOrder.map((section, index) => ({
      id: section.id,
      sort_order: index,
    }));
    reorderSectionsMutation.mutate({ pageId: id, sections: sectionUpdates });
  };

  if (pageLoading || sectionsLoading) {
    return (
      <AdminLayout>
        <div className="p-6 lg:p-8">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!page) {
    return (
      <AdminLayout>
        <div className="p-6 lg:p-8">
          <div className="text-center py-12">
            <p className="text-muted-foreground">Page not found</p>
            <Button variant="outline" className="mt-4" onClick={() => navigate("/admin/pages")}>
              Back to Pages
            </Button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/admin/pages")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{page.title}</h1>
              <p className="text-sm text-muted-foreground">/page/{page.slug}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={isPreviewMode ? "default" : "outline"}
              onClick={() => setIsPreviewMode(!isPreviewMode)}
            >
              <Eye className="mr-2 h-4 w-4" />
              {isPreviewMode ? "Edit" : "Preview"}
            </Button>
            {page.is_published && (
              <Button variant="outline" asChild>
                <a href={`/page/${page.slug}`} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  View Live
                </a>
              </Button>
            )}
            <Button onClick={handleSavePage} disabled={updatePageMutation.isPending}>
              {updatePageMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Save
            </Button>
          </div>
        </div>

        {isPreviewMode ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Page Preview</h2>
              <Badge variant="outline">Preview Mode</Badge>
            </div>
            <PagePreview 
              sections={orderedSections} 
              pageTitle={pageData.title}
              pageDescription={pageData.description}
            />
          </div>
        ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Page Settings */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Page Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="is_published">Published</Label>
                  <Switch
                    id="is_published"
                    checked={pageData.is_published}
                    onCheckedChange={(checked) => setPageData({ ...pageData, is_published: checked })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">Title (English)</Label>
                  <Input
                    id="title"
                    value={pageData.title}
                    onChange={(e) => setPageData({ ...pageData, title: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title_so">Title (Somali)</Label>
                  <Input
                    id="title_so"
                    value={pageData.title_so}
                    onChange={(e) => setPageData({ ...pageData, title_so: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="slug">URL Slug</Label>
                  <Input
                    id="slug"
                    value={pageData.slug}
                    onChange={(e) => setPageData({ ...pageData, slug: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={pageData.description}
                    onChange={(e) => setPageData({ ...pageData, description: e.target.value })}
                    rows={2}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>SEO</CardTitle>
                <CardDescription>Search engine optimization settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="meta_title">Meta Title</Label>
                  <Input
                    id="meta_title"
                    value={pageData.meta_title}
                    onChange={(e) => setPageData({ ...pageData, meta_title: e.target.value })}
                    placeholder="Page title for search engines"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="meta_description">Meta Description</Label>
                  <Textarea
                    id="meta_description"
                    value={pageData.meta_description}
                    onChange={(e) => setPageData({ ...pageData, meta_description: e.target.value })}
                    placeholder="Brief description for search results"
                    rows={2}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Page Sections */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Page Sections</h2>
              <Dialog open={isAddSectionOpen} onOpenChange={setIsAddSectionOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Section
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Section</DialogTitle>
                    <DialogDescription>Choose a section type to add to your page.</DialogDescription>
                  </DialogHeader>
                  <div className="grid grid-cols-2 gap-2">
                    {SECTION_TYPES.map((type) => (
                      <Button
                        key={type.value}
                        variant={addSectionType === type.value ? "default" : "outline"}
                        className="justify-start"
                        onClick={() => setAddSectionType(type.value)}
                      >
                        {type.icon}
                        <span className="ml-2">{type.label}</span>
                      </Button>
                    ))}
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsAddSectionOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddSection} disabled={!addSectionType || createSectionMutation.isPending}>
                      {createSectionMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Add Section
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {orderedSections.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Layout className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No sections yet</p>
                  <p className="text-sm">Add your first section to start building your page.</p>
                </CardContent>
              </Card>
            ) : (
              <Reorder.Group
                axis="y"
                values={orderedSections}
                onReorder={handleReorder}
                className="space-y-4"
              >
                {orderedSections.map((section) => (
                  <DraggableSectionEditor
                    key={section.id}
                    section={section}
                    pageId={id!}
                    onUpdate={(updates) => handleUpdateSection(section.id, updates)}
                    onDelete={() => handleDeleteSection(section.id)}
                  />
                ))}
              </Reorder.Group>
            )}
          </div>
        </div>
        )}
      </div>
    </AdminLayout>
  );
}
