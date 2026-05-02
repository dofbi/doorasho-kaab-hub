import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import type { Widget } from "@/hooks/useWidgets";
import { sanitizeHtml } from "@/lib/sanitize";
import { withCacheBust } from "@/lib/optimizeImage";

interface WidgetRendererProps {
  widget: Widget;
}

interface WidgetSettings {
  title?: string;
  title_so?: string;
  subtitle?: string;
  subtitle_so?: string;
  count?: number;
  category?: string;
  html_content?: string;
  html_content_so?: string;
  video_url?: string;
  background_color?: string;
  text_color?: string;
  cta_text?: string;
  cta_text_so?: string;
  cta_link?: string;
  images?: string;
}

function useLocalizedText() {
  const { language } = useLanguage();
  
  return (settings: WidgetSettings, field: 'title' | 'subtitle' | 'cta_text' | 'html_content') => {
    if (language === 'so') {
      const soField = `${field}_so` as keyof WidgetSettings;
      return (settings[soField] as string) || settings[field];
    }
    return settings[field];
  };
}

function RecentNewsWidget({ settings }: { settings: WidgetSettings }) {
  const count = settings.count || 5;
  const getText = useLocalizedText();
  
  const { data: news = [], isLoading } = useQuery({
    queryKey: ["widget-news", count, settings.category],
    queryFn: async () => {
      let query = supabase
        .from("content_items")
        .select("id, title, excerpt, featured_image, published_at, slug, updated_at")
        .eq("content_type", "news")
        .eq("is_published", true)
        .order("published_at", { ascending: false })
        .limit(count);
      
      if (settings.category) {
        query = query.eq("category", settings.category);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {getText(settings, 'title') && <h3 className="text-xl font-semibold">{getText(settings, 'title')}</h3>}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {news.map((item) => (
          <Card key={item.id} className="overflow-hidden">
            {item.featured_image && (
              <div className="aspect-video overflow-hidden">
                <img 
                  src={withCacheBust(item.featured_image, item.updated_at)} 
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <CardHeader className="pb-2">
              <CardTitle className="text-base line-clamp-2">{item.title}</CardTitle>
            </CardHeader>
            <CardContent>
              {item.excerpt && (
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                  {item.excerpt}
                </p>
              )}
              <Button variant="link" className="p-0 h-auto" asChild>
                <Link to={`/updates/${item.slug || item.id}`}>Read more</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function FeaturedCoursesWidget({ settings }: { settings: WidgetSettings }) {
  const count = settings.count || 4;
  const getText = useLocalizedText();
  
  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["widget-courses", count],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_items")
        .select("id, title, excerpt, featured_image, metadata, slug, updated_at")
        .eq("content_type", "course")
        .eq("is_published", true)
        .order("published_at", { ascending: false })
        .limit(count);
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {getText(settings, 'title') && <h3 className="text-xl font-semibold">{getText(settings, 'title')}</h3>}
      <div className="grid gap-4 md:grid-cols-2">
        {courses.map((course) => {
          const metadata = course.metadata as Record<string, unknown> | null;
          return (
            <Card key={course.id} className="overflow-hidden">
              {course.featured_image && (
                <div className="aspect-video overflow-hidden">
                  <img 
                    src={withCacheBust(course.featured_image, course.updated_at)} 
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  {metadata?.duration && (
                    <Badge variant="secondary">{String(metadata.duration)}</Badge>
                  )}
                  {metadata?.lessons && (
                    <Badge variant="outline">{String(metadata.lessons)} lessons</Badge>
                  )}
                </div>
                <CardTitle className="text-base">{course.title}</CardTitle>
              </CardHeader>
              <CardContent>
                {course.excerpt && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {course.excerpt}
                  </p>
                )}
                <Button variant="link" className="p-0 h-auto" asChild>
                  <Link to={`/learn/${course.slug || course.id}`}>Start learning</Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function BannerWidget({ settings }: { settings: WidgetSettings }) {
  const getText = useLocalizedText();
  
  return (
    <div 
      className="rounded-lg p-6 md:p-8"
      style={{ 
        backgroundColor: settings.background_color || 'hsl(var(--primary))',
        color: settings.text_color || 'hsl(var(--primary-foreground))'
      }}
    >
      {getText(settings, 'title') && <h3 className="text-2xl font-bold mb-2">{getText(settings, 'title')}</h3>}
      {getText(settings, 'subtitle') && <p className="text-lg opacity-90 mb-4">{getText(settings, 'subtitle')}</p>}
      {getText(settings, 'cta_text') && settings.cta_link && (
        <Button variant="secondary" asChild>
          <Link to={settings.cta_link}>{getText(settings, 'cta_text')}</Link>
        </Button>
      )}
    </div>
  );
}

function HTMLWidget({ settings }: { settings: WidgetSettings }) {
  const getText = useLocalizedText();
  const content = getText(settings, 'html_content');
  
  if (!content) return null;
  
  return (
    <div 
      className="prose prose-lg max-w-none dark:prose-invert"
      dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }}
    />
  );
}

function VideoWidget({ settings }: { settings: WidgetSettings }) {
  const getText = useLocalizedText();
  
  const getEmbedUrl = (url: string) => {
    if (url.includes("youtube.com/watch")) {
      const videoId = new URL(url).searchParams.get("v");
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (url.includes("youtu.be/")) {
      const videoId = url.split("youtu.be/")[1];
      return `https://www.youtube.com/embed/${videoId}`;
    }
    if (url.includes("vimeo.com/")) {
      const videoId = url.split("vimeo.com/")[1];
      return `https://player.vimeo.com/video/${videoId}`;
    }
    return url;
  };

  if (!settings.video_url) return null;

  return (
    <div className="space-y-4">
      {getText(settings, 'title') && <h3 className="text-xl font-semibold">{getText(settings, 'title')}</h3>}
      <div className="aspect-video rounded-lg overflow-hidden shadow-lg">
        <iframe
          src={getEmbedUrl(settings.video_url)}
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
}

function AnnouncementsWidget({ settings }: { settings: WidgetSettings }) {
  const count = settings.count || 3;
  const getText = useLocalizedText();
  
  const { data: news = [], isLoading } = useQuery({
    queryKey: ["widget-announcements", count],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_items")
        .select("id, title, excerpt, published_at, slug")
        .eq("content_type", "news")
        .eq("is_published", true)
        .order("published_at", { ascending: false })
        .limit(count);
      if (error) throw error;
      return data;
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-4">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {getText(settings, 'title') && <h3 className="text-lg font-semibold">{getText(settings, 'title')}</h3>}
      {news.map((item) => (
        <div key={item.id} className="border-l-4 border-primary pl-4 py-2">
          <Link 
            to={`/updates/${item.slug || item.id}`}
            className="font-medium hover:text-primary transition-colors"
          >
            {item.title}
          </Link>
          {item.published_at && (
            <p className="text-xs text-muted-foreground mt-1">
              {new Date(item.published_at).toLocaleDateString()}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

function ImageGalleryWidget({ settings }: { settings: WidgetSettings }) {
  const images = (settings.images || "").split("\n").filter(Boolean);
  const getText = useLocalizedText();

  if (images.length === 0) return null;

  return (
    <div className="space-y-4">
      {getText(settings, 'title') && <h3 className="text-xl font-semibold">{getText(settings, 'title')}</h3>}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {images.map((src, index) => (
          <div key={index} className="aspect-square rounded-lg overflow-hidden">
            <img
              src={src}
              alt={`Gallery image ${index + 1}`}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function WidgetRenderer({ widget }: WidgetRendererProps) {
  const settings = (widget.settings as WidgetSettings) || {};

  switch (widget.widget_type) {
    case "recent_news":
      return <RecentNewsWidget settings={settings} />;
    case "featured_courses":
      return <FeaturedCoursesWidget settings={settings} />;
    case "banner":
      return <BannerWidget settings={settings} />;
    case "html":
      return <HTMLWidget settings={settings} />;
    case "video":
      return <VideoWidget settings={settings} />;
    case "announcements":
      return <AnnouncementsWidget settings={settings} />;
    case "image_gallery":
      return <ImageGalleryWidget settings={settings} />;
    default:
      return (
        <div className="p-4 border border-dashed rounded-lg text-center text-muted-foreground">
          Unknown widget type: {widget.widget_type}
        </div>
      );
  }
}
