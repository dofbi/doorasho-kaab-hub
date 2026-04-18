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
  DocumentsSection,
  ChecklistSection,
  ContactFormSection,
  FeaturedVideosSection,
  VideoGridSection,
  EventsCarouselSection,
  EventsGridSection,
  ImageGallerySection,
  PollingStationFinderSection,
  AmbassadorsArchiveSection,
} from "@/components/sections";

interface SectionRendererProps {
  section: PageSection;
}

export function SectionRenderer({ section }: SectionRendererProps) {
  const { language } = useLanguage();
  
  if (!section.is_visible) {
    return null;
  }
  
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
    case 'stats':
      return <StatsSection title={title} content={content} settings={settings} />;
    case 'accordion':
      return <AccordionSection title={title} content={content} settings={settings} />;
    case 'timeline':
      return <TimelineSection title={title} content={content} settings={settings} />;
    case 'pricing':
      return <PricingSection title={title} content={content} settings={settings} />;
    case 'logocarousel':
      return <LogoCarouselSection title={title} content={content} settings={settings} />;
    case 'cardgrid':
      return <CardGridSection title={title} content={content} settings={settings} />;
    case 'countdown':
      return <CountdownSection title={title} content={content} settings={settings} />;
    case 'contactinfo':
      return <ContactInfoSection title={title} content={content} settings={settings} />;
    case 'imagetext':
      return <ImageTextSection title={title} content={content} settings={settings} />;
    case 'quickactions':
      return <QuickActionsSection title={title} content={content} settings={settings} />;
    case 'recentnews':
      return <RecentNewsSection title={title} content={content} settings={settings} />;
    case 'incidentchart':
      return <IncidentChartSection title={title} content={content} settings={settings} />;
    case 'documents':
      return <DocumentsSection title={title} content={content} settings={settings} />;
    case 'checklist':
      return <ChecklistSection title={title} content={content} settings={settings} />;
    case 'contactform':
      return <ContactFormSection title={title} content={content} settings={settings} />;
    case 'featured_videos':
      return <FeaturedVideosSection title={title} content={content} settings={settings} />;
    case 'video_grid':
      return <VideoGridSection title={title} content={content} settings={settings} />;
    case 'events_carousel':
      return <EventsCarouselSection title={title} content={content} settings={settings} />;
    case 'events_grid':
      return <EventsGridSection title={title} content={content} settings={settings} />;
    case 'image_gallery':
      return <ImageGallerySection title={title} content={content} settings={settings} />;
    case 'polling_station_finder':
      return <PollingStationFinderSection title={title} content={content} settings={settings} />;
    case 'ambassadors_archive':
      return <AmbassadorsArchiveSection title={title} content={content} settings={settings} />;
    case 'hero':
    case 'content':
    case 'cta':
      // These are handled differently in DynamicPage, skip here
      return null;
    default:
      return null;
  }
}
