import { useParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { usePageBySlug, usePageSections } from "@/hooks/usePages";
import { useLanguage } from "@/contexts/LanguageContext";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { useSectionWidgets } from "@/hooks/useWidgets";
import type { Widget } from "@/hooks/useWidgets";
import { sanitizeHtml } from "@/lib/sanitize";
import { applyColorOpacity } from "@/lib/colorOpacity";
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
  ContactFormSection,
} from "@/components/sections";

interface SectionSettings {
  background_image?: string;
  background_color?: string;
  cta_text?: string;
  cta_text_so?: string;
  cta_link?: string;
  button_text?: string;
  button_text_so?: string;
  button_link?: string;
  video_url?: string;
  images?: string;
  testimonials?: Array<{ quote: string; quote_so?: string; author: string; author_so?: string; role?: string; role_so?: string; image?: string }>;
  members?: Array<{ name: string; name_so?: string; role: string; role_so?: string; image?: string; bio?: string; bio_so?: string }>;
  features?: Array<{ title: string; title_so?: string; description: string; description_so?: string; icon?: string }>;
  stats?: Array<{ value: string; value_so?: string; label: string; label_so?: string }>;
  columns?: number;
  // Accordion
  items?: Array<{ question: string; question_so?: string; answer: string; answer_so?: string }>;
  allow_multiple?: boolean;
  // Timeline
  events?: Array<{ date: string; date_so?: string; title: string; title_so?: string; description: string; description_so?: string; icon?: string }>;
  layout?: string;
  // Pricing
  tiers?: Array<{ name: string; name_so?: string; price: string; price_so?: string; description: string; description_so?: string; features: string[]; features_so?: string[]; button_text: string; button_text_so?: string; button_link: string; is_featured?: boolean }>;
  // Logos
  logos?: Array<{ url: string; alt: string; alt_so?: string; link?: string }>;
  grayscale?: boolean;
  // Cards
  cards?: Array<{ title: string; title_so?: string; description: string; description_so?: string; image?: string; link?: string; link_text?: string; link_text_so?: string }>;
  card_style?: 'shadow' | 'border' | 'flat';
  // Countdown
  target_date?: string;
  event_name?: string;
  event_name_so?: string;
  show_seconds?: boolean;
  // Contact
  email?: string;
  phone?: string;
  address?: string;
  address_so?: string;
  hours?: string;
  hours_so?: string;
  website?: string;
  map_embed_url?: string;
  // Image + Text
  image_url?: string;
  image_alt?: string;
  image_alt_so?: string;
  image_position?: 'left' | 'right';
  // Quick Actions
  actions?: Array<{ icon: string; title: string; title_so?: string; description?: string; description_so?: string; link: string; color?: string }>;
  style?: 'cards' | 'minimal' | 'outlined';
  // Recent News
  count?: number;
  category?: string;
  show_images?: boolean;
  show_excerpt?: boolean;
  show_date?: boolean;
  // Incident Chart
  chart_type?: 'status' | 'type' | 'region' | 'priority' | 'trend';
  days?: number;
  height?: number;
  show_legend?: boolean;
  // Hero
  hero_style?: 'gradient' | 'image' | 'color' | 'clean';
  gradient_from?: string;
  gradient_to?: string;
  gradient_direction?: 'r' | 'br' | 'b' | 'tr';
  gradient_from_position?: number;
  gradient_to_position?: number;
  gradient_from_opacity?: number;
  gradient_to_opacity?: number;
}

function HeroSection({ 
  title, 
  content, 
  settings,
  language,
}: { 
  title: string | null; 
  content: string | null; 
  settings: SectionSettings;
  language: string;
}) {
  const ctaText = language === 'so' ? (settings.cta_text_so || settings.cta_text) : settings.cta_text;
  const heroStyle = settings.hero_style ?? (settings.background_image ? 'image' : 'gradient');

  if (heroStyle === 'image') {
    const style: React.CSSProperties = {
      backgroundColor: settings.background_color || 'hsl(var(--primary))',
      backgroundImage: settings.background_image ? `url(${settings.background_image})` : undefined,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
    return (
      <section className="relative py-20 md:py-32 text-primary-foreground bg-primary" style={style}>
        <div className="absolute inset-0 bg-black/50" />
        <div className="container-app relative z-10 text-center">
          {title && <h1 className="text-4xl md:text-6xl font-bold mb-6">{title}</h1>}
          {content && <p className="text-xl md:text-2xl max-w-3xl mx-auto mb-8 opacity-90">{content}</p>}
          {ctaText && settings.cta_link && (
            <Button size="lg" variant="secondary" asChild>
              <Link to={settings.cta_link}>{ctaText}</Link>
            </Button>
          )}
        </div>
      </section>
    );
  }

  if (heroStyle === 'color') {
    return (
      <section
        className="py-20 md:py-32 text-primary-foreground"
        style={{ backgroundColor: settings.background_color || 'hsl(var(--primary))' }}
      >
        <div className="container-app text-center">
          {title && <h1 className="text-4xl md:text-6xl font-bold mb-6">{title}</h1>}
          {content && <p className="text-xl md:text-2xl max-w-3xl mx-auto mb-8 opacity-90">{content}</p>}
          {ctaText && settings.cta_link && (
            <Button size="lg" variant="secondary" asChild>
              <Link to={settings.cta_link}>{ctaText}</Link>
            </Button>
          )}
        </div>
      </section>
    );
  }

  if (heroStyle === 'clean') {
    return (
      <section className="py-8 md:py-12 border-b bg-background">
        <div className="container-app">
          {title && <h1 className="text-2xl md:text-3xl font-bold text-foreground">{title}</h1>}
          {content && <p className="text-muted-foreground mt-1">{content}</p>}
          {ctaText && settings.cta_link && (
            <Button className="mt-4" asChild>
              <Link to={settings.cta_link}>{ctaText}</Link>
            </Button>
          )}
        </div>
      </section>
    );
  }

  // gradient (default)
  const dirMap: Record<string, string> = { r: 'to right', br: 'to bottom right', b: 'to bottom', tr: 'to top right' };
  const dir = dirMap[settings.gradient_direction ?? 'r'];
  const from = applyColorOpacity(settings.gradient_from || 'hsl(var(--primary))', settings.gradient_from_opacity ?? 100);
  const to = applyColorOpacity(settings.gradient_to || 'hsl(var(--primary) / 0.7)', settings.gradient_to_opacity ?? 100);
  const fromPos = settings.gradient_from_position ?? 0;
  const toPos = settings.gradient_to_position ?? 100;
  const gradientStyle: React.CSSProperties = {
    backgroundImage: `linear-gradient(${dir}, ${from} ${fromPos}%, ${to} ${toPos}%)`,
  };
  return (
    <section className="py-16 md:py-24 text-primary-foreground" style={gradientStyle}>
      <div className="container-app">
        {title && <h1 className="text-3xl md:text-5xl font-bold">{title}</h1>}
        {content && <p className="text-base md:text-lg mt-3 max-w-3xl opacity-90">{content}</p>}
        {ctaText && settings.cta_link && (
          <Button className="mt-6" variant="secondary" asChild>
            <Link to={settings.cta_link}>{ctaText}</Link>
          </Button>
        )}
      </div>
    </section>
  );
}

function ContentSection({ 
  title, 
  content 
}: { 
  title: string | null; 
  content: string | null; 
}) {
  return (
    <section className="py-16 md:py-24">
      <div className="container-app">
        {title && <h2 className="text-3xl font-bold mb-8 text-center">{title}</h2>}
        {content && (
          <div 
            className="prose prose-lg max-w-none dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }}
          />
        )}
      </div>
    </section>
  );
}

function CTASection({ 
  title, 
  content, 
  settings,
  language,
}: { 
  title: string | null; 
  content: string | null; 
  settings: SectionSettings;
  language: string;
}) {
  const buttonText = language === 'so' ? (settings.button_text_so || settings.button_text) : settings.button_text;

  return (
    <section 
      className="py-16 md:py-24 text-primary-foreground"
      style={{ backgroundColor: settings.background_color || 'hsl(var(--primary))' }}
    >
      <div className="container-app text-center">
        {title && <h2 className="text-3xl font-bold mb-4">{title}</h2>}
        {content && <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">{content}</p>}
        {buttonText && settings.button_link && (
          <Button size="lg" variant="secondary" asChild>
            <Link to={settings.button_link}>{buttonText}</Link>
          </Button>
        )}
      </div>
    </section>
  );
}

function VideoSection({ 
  title, 
  settings 
}: { 
  title: string | null; 
  settings: SectionSettings;
}) {
  const getEmbedUrl = (url: string) => {
    if (url.includes('youtube.com/watch')) {
      const videoId = new URL(url).searchParams.get('v');
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (url.includes('vimeo.com/')) {
      const videoId = url.split('vimeo.com/')[1];
      return `https://player.vimeo.com/video/${videoId}`;
    }
    return url;
  };

  if (!settings.video_url) return null;

  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container-app">
        {title && <h2 className="text-3xl font-bold mb-8 text-center">{title}</h2>}
        <div className="aspect-video max-w-4xl mx-auto rounded-lg overflow-hidden shadow-lg">
          <iframe
            src={getEmbedUrl(settings.video_url)}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}

function GallerySection({ 
  title, 
  settings 
}: { 
  title: string | null; 
  settings: SectionSettings;
}) {
  const images = (settings.images || '').split('\n').filter(Boolean);

  if (images.length === 0) return null;

  return (
    <section className="py-16 md:py-24">
      <div className="container-app">
        {title && <h2 className="text-3xl font-bold mb-8 text-center">{title}</h2>}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((src, index) => (
            <div key={index} className="aspect-square rounded-lg overflow-hidden bg-muted">
              <img
                src={src}
                alt={`Gallery image ${index + 1}`}
                className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Component to render widgets for a section
function SectionWidgets({ sectionId }: { sectionId: string }) {
  const { data: pageWidgets = [], isLoading } = useSectionWidgets(sectionId);
  
  if (isLoading || pageWidgets.length === 0) return null;
  
  return (
    <div className="container-app py-8">
      <div className="space-y-6">
      {pageWidgets.map((pw) => {
        const widget = pw.widget as unknown as Widget;
        if (!widget) return null;
        return (
          <div key={pw.id}>
            <WidgetRenderer widget={widget} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function DynamicPage() {
  const { slug } = useParams();
  const { data: page, isLoading: pageLoading } = usePageBySlug(slug);
  const { data: sections = [], isLoading: sectionsLoading } = usePageSections(page?.id);
  const { language } = useLanguage();

  if (pageLoading || sectionsLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  if (!page) {
    return (
      <Layout>
        <div className="container-app py-24 text-center">
          <h1 className="text-4xl font-bold mb-4">Page Not Found</h1>
          <p className="text-muted-foreground mb-8">
            The page you're looking for doesn't exist or has been removed.
          </p>
          <Button asChild>
            <Link to="/">Go Home</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const getLocalizedText = (en: string | null, so: string | null) => {
    if (language === 'so' && so) return so;
    return en;
  };

  const visibleSections = sections.filter((s) => s.is_visible);

  return (
    <Layout>
      {visibleSections.map((section) => {
        const title = getLocalizedText(section.title, section.title_so);
        const content = getLocalizedText(section.content, section.content_so);
        const settings = (section.settings as SectionSettings) || {};

        let sectionContent = null;
        switch (section.section_type) {
          case 'hero':
            sectionContent = <HeroSection key={section.id} title={title} content={content} settings={settings} language={language} />;
            break;
          case 'content':
            sectionContent = <ContentSection key={section.id} title={title} content={content} />;
            break;
          case 'cta':
            sectionContent = <CTASection key={section.id} title={title} content={content} settings={settings} language={language} />;
            break;
          case 'video':
            sectionContent = <VideoSection key={section.id} title={title} settings={settings} />;
            break;
          case 'gallery':
            sectionContent = <GallerySection key={section.id} title={title} settings={settings} />;
            break;
          case 'testimonials':
            sectionContent = <TestimonialsSection key={section.id} title={title} content={content} settings={settings} />;
            break;
          case 'team':
            sectionContent = <TeamSection key={section.id} title={title} content={content} settings={settings} />;
            break;
          case 'features':
            sectionContent = <FeaturesSection key={section.id} title={title} content={content} settings={{ ...settings, layout: settings.layout as 'grid' | 'list' | 'cards' | 'steps' | undefined }} />;
            break;
          case 'stats':
            sectionContent = <StatsSection key={section.id} title={title} content={content} settings={settings} />;
            break;
          case 'accordion':
            sectionContent = <AccordionSection key={section.id} title={title} content={content} settings={settings} />;
            break;
          case 'timeline':
            sectionContent = <TimelineSection key={section.id} title={title} content={content} settings={{ ...settings, layout: settings.layout as 'vertical' | 'horizontal' | undefined }} />;
            break;
          case 'pricing':
            sectionContent = <PricingSection key={section.id} title={title} content={content} settings={settings} />;
            break;
          case 'logos':
            sectionContent = <LogoCarouselSection key={section.id} title={title} content={content} settings={settings} />;
            break;
          case 'cards':
            sectionContent = <CardGridSection key={section.id} title={title} content={content} settings={settings} />;
            break;
          case 'countdown':
            sectionContent = <CountdownSection key={section.id} title={title} content={content} settings={settings} />;
            break;
          case 'contact':
            sectionContent = <ContactInfoSection key={section.id} title={title} content={content} settings={{ ...settings, layout: settings.layout as 'side-by-side' | 'stacked' | undefined }} />;
            break;
          case 'imagetext':
            sectionContent = <ImageTextSection key={section.id} title={title} content={content} settings={settings} />;
            break;
          case 'quickactions':
            sectionContent = <QuickActionsSection key={section.id} title={title} content={content} settings={{ 
              actions: settings.actions, 
              columns: settings.columns as 2 | 3 | 4 | undefined, 
              style: settings.style 
            }} />;
            break;
          case 'recentnews':
            sectionContent = <RecentNewsSection key={section.id} title={title} content={content} settings={{
              count: settings.count,
              category: settings.category,
              layout: settings.layout as 'grid' | 'list' | 'featured' | undefined,
              show_images: settings.show_images,
              show_excerpt: settings.show_excerpt,
              show_date: settings.show_date,
              cta_text: settings.cta_text,
              cta_text_so: settings.cta_text_so,
              cta_link: settings.cta_link,
            }} />;
            break;
          case 'incidentchart':
            sectionContent = <IncidentChartSection key={section.id} title={title} content={content} settings={{
              chart_type: settings.chart_type,
              days: settings.days,
              height: settings.height,
              show_legend: settings.show_legend,
            }} />;
            break;
          case 'contactform':
            sectionContent = <ContactFormSection key={section.id} title={title} content={content} settings={settings} pageId={page?.id} />;
            break;
          default:
            sectionContent = null;
        }

        return (
          <div key={section.id}>
            {sectionContent}
            <SectionWidgets sectionId={section.id} />
          </div>
        );
      })}
      
      {visibleSections.length === 0 && (
        <div className="container-app py-24 text-center">
          <h1 className="text-4xl font-bold mb-4">
            {getLocalizedText(page.title, page.title_so)}
          </h1>
          {page.description && (
            <p className="text-muted-foreground">
              {getLocalizedText(page.description, page.description_so)}
            </p>
          )}
        </div>
      )}
    </Layout>
  );
}
