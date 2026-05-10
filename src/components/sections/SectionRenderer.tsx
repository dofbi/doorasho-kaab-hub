import { lazy, Suspense } from "react";
import type { PageSection } from "@/hooks/usePages";
import { useLanguage } from "@/contexts/LanguageContext";

// Lazy-load every section so the main bundle only ships the renderer,
// not all section components. Each section becomes its own chunk loaded
// on demand based on the CMS-driven page composition.
const TestimonialsSection = lazy(() => import("./TestimonialsSection").then(m => ({ default: m.TestimonialsSection })));
const TeamSection = lazy(() => import("./TeamSection").then(m => ({ default: m.TeamSection })));
const FeaturesSection = lazy(() => import("./FeaturesSection").then(m => ({ default: m.FeaturesSection })));
const StatsSection = lazy(() => import("./StatsSection").then(m => ({ default: m.StatsSection })));
const AccordionSection = lazy(() => import("./AccordionSection").then(m => ({ default: m.AccordionSection })));
const TimelineSection = lazy(() => import("./TimelineSection").then(m => ({ default: m.TimelineSection })));
const PricingSection = lazy(() => import("./PricingSection").then(m => ({ default: m.PricingSection })));
const LogoCarouselSection = lazy(() => import("./LogoCarouselSection").then(m => ({ default: m.LogoCarouselSection })));
const CardGridSection = lazy(() => import("./CardGridSection").then(m => ({ default: m.CardGridSection })));
const CountdownSection = lazy(() => import("./CountdownSection").then(m => ({ default: m.CountdownSection })));
const ContactInfoSection = lazy(() => import("./ContactInfoSection").then(m => ({ default: m.ContactInfoSection })));
const ImageTextSection = lazy(() => import("./ImageTextSection").then(m => ({ default: m.ImageTextSection })));
const QuickActionsSection = lazy(() => import("./QuickActionsSection").then(m => ({ default: m.QuickActionsSection })));
const RecentNewsSection = lazy(() => import("./RecentNewsSection").then(m => ({ default: m.RecentNewsSection })));
const IncidentChartSection = lazy(() => import("./IncidentChartSection").then(m => ({ default: m.IncidentChartSection })));
const DocumentsSection = lazy(() => import("./DocumentsSection").then(m => ({ default: m.DocumentsSection })));
const ChecklistSection = lazy(() => import("./ChecklistSection").then(m => ({ default: m.ChecklistSection })));
const ContactFormSection = lazy(() => import("./ContactFormSection").then(m => ({ default: m.ContactFormSection })));
const FeaturedVideosSection = lazy(() => import("./FeaturedVideosSection").then(m => ({ default: m.FeaturedVideosSection })));
const VideoGridSection = lazy(() => import("./VideoGridSection").then(m => ({ default: m.VideoGridSection })));
const EventsCarouselSection = lazy(() => import("./EventsCarouselSection").then(m => ({ default: m.EventsCarouselSection })));
const EventsGridSection = lazy(() => import("./EventsGridSection").then(m => ({ default: m.EventsGridSection })));
const ImageGallerySection = lazy(() => import("./ImageGallerySection").then(m => ({ default: m.ImageGallerySection })));
const PollingStationFinderSection = lazy(() => import("./PollingStationFinderSection").then(m => ({ default: m.PollingStationFinderSection })));
const AmbassadorsArchiveSection = lazy(() => import("./AmbassadorsArchiveSection").then(m => ({ default: m.AmbassadorsArchiveSection })));
const PageHeroSection = lazy(() => import("./PageHeroSection").then(m => ({ default: m.PageHeroSection })));
const PageContentSection = lazy(() => import("./PageContentSection").then(m => ({ default: m.PageContentSection })));
const PageCTASection = lazy(() => import("./PageCTASection").then(m => ({ default: m.PageCTASection })));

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

  const props = { title, content, settings };

  let node: JSX.Element | null = null;
  switch (section.section_type) {
    case 'testimonials': node = <TestimonialsSection {...props} />; break;
    case 'team': node = <TeamSection {...props} />; break;
    case 'features': node = <FeaturesSection {...props} />; break;
    case 'stats': node = <StatsSection {...props} />; break;
    case 'accordion': node = <AccordionSection {...props} />; break;
    case 'timeline': node = <TimelineSection {...props} />; break;
    case 'pricing': node = <PricingSection {...props} />; break;
    case 'logocarousel': node = <LogoCarouselSection {...props} />; break;
    case 'cardgrid': node = <CardGridSection {...props} />; break;
    case 'countdown': node = <CountdownSection {...props} />; break;
    case 'contactinfo': node = <ContactInfoSection {...props} />; break;
    case 'imagetext': node = <ImageTextSection {...props} />; break;
    case 'quickactions': node = <QuickActionsSection {...props} />; break;
    case 'recentnews': node = <RecentNewsSection {...props} />; break;
    case 'incidentchart': node = <IncidentChartSection {...props} />; break;
    case 'documents': node = <DocumentsSection {...props} />; break;
    case 'checklist': node = <ChecklistSection {...props} />; break;
    case 'contactform': node = <ContactFormSection {...props} />; break;
    case 'featured_videos': node = <FeaturedVideosSection {...props} />; break;
    case 'video_grid': node = <VideoGridSection {...props} />; break;
    case 'events_carousel': node = <EventsCarouselSection {...props} />; break;
    case 'events_grid': node = <EventsGridSection {...props} />; break;
    case 'image_gallery': node = <ImageGallerySection {...props} />; break;
    case 'polling_station_finder': node = <PollingStationFinderSection {...props} />; break;
    case 'ambassadors_archive': node = <AmbassadorsArchiveSection {...props} />; break;
    case 'hero':
      node = <PageHeroSection title={title || null} content={content || null} settings={settings as any} language={language} />;
      break;
    case 'content':
      node = <PageContentSection title={title || null} content={content || null} />;
      break;
    case 'cta':
      node = <PageCTASection title={title || null} content={content || null} settings={settings as any} language={language} />;
      break;
    default:
      return null;
  }

  return <Suspense fallback={null}>{node}</Suspense>;
}
