import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Calendar, ArrowRight } from "lucide-react";
import { optimizeSupabaseImage } from "@/lib/optimizeImage";
import { cn } from "@/lib/utils";

interface RecentNewsSectionSettings {
  count?: number;
  category?: string;
  layout?: 'grid' | 'list' | 'featured';
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  show_images?: boolean;
  show_excerpt?: boolean;
  show_date?: boolean;
  cta_text?: string;
  cta_text_so?: string;
  cta_link?: string;
}

interface RecentNewsSectionProps {
  title: string | null;
  content: string | null;
  settings: RecentNewsSectionSettings;
}

export function RecentNewsSection({ title, content, settings }: RecentNewsSectionProps) {
  const { language } = useLanguage();
  const count = settings.count || 6;
  const layout = settings.layout || 'grid';
  const columns = settings.columns || 3;
  const showImages = settings.show_images !== false;
  const showExcerpt = settings.show_excerpt !== false;
  const showDate = settings.show_date !== false;

  const { data: news = [], isLoading } = useQuery({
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

  const ctaText = language === 'so' 
    ? settings.cta_text_so || settings.cta_text 
    : settings.cta_text;

  const gridColsClass: Record<number, string> = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    5: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5',
    6: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6',
  };

  const getLayoutClass = () => {
    switch (layout) {
      case 'list': return 'flex flex-col gap-4';
      case 'featured': return 'grid grid-cols-1 lg:grid-cols-2 gap-6';
      case 'grid':
      default: return `grid ${gridColsClass[columns] || gridColsClass[3]} gap-6`;
    }
  };

  if (isLoading) {
    return (
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4">
          {title && <Skeleton className="h-10 w-64 mx-auto mb-8" />}
          <div className={getLayoutClass()}>
            {Array.from({ length: count }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-0">
                  {showImages && <Skeleton className="h-48 w-full" />}
                  <div className="p-4 space-y-2">
                    <Skeleton className="h-6 w-3/4" />
                    {showExcerpt && <Skeleton className="h-4 w-full" />}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (news.length === 0) {
    return null;
  }

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4">
        {title && <h2 className="text-3xl font-bold mb-4 text-center">{title}</h2>}
        {content && (
          <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-12">{content}</p>
        )}
        
        <div className={getLayoutClass()}>
          {news.map((article, index) => {
            const isFeatured = layout === 'featured' && index === 0;
            
            return (
              <Link 
                to={`/updates/${article.slug || article.id}`} 
                key={article.id}
                className={isFeatured ? 'lg:row-span-2' : ''}
              >
                <Card className="h-full overflow-hidden hover:shadow-lg transition-shadow">
                  <CardContent className={`p-0 ${layout === 'list' ? 'flex gap-4' : ''}`}>
                    {showImages && article.featured_image && (
                      <div className={cn(
                        "overflow-hidden bg-muted relative",
                        layout === 'list' ? 'w-32 h-24 flex-shrink-0' : 'aspect-video w-full'
                      )}>
                        <img
                          src={optimizeSupabaseImage(article.featured_image, layout === 'list' ? 200 : isFeatured ? 1200 : 600)}
                          alt={article.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <div className={`p-4 ${layout === 'list' ? 'flex-1 flex flex-col justify-center' : ''}`}>
                      {showDate && article.published_at && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                          <Calendar className="h-3 w-3" />
                          {format(new Date(article.published_at), 'MMM d, yyyy')}
                        </div>
                      )}
                      <h3 className={`font-semibold line-clamp-2 ${isFeatured ? 'text-xl' : 'text-lg'}`}>
                        {article.title}
                      </h3>
                      {showExcerpt && article.excerpt && (
                        <p className={`text-muted-foreground mt-2 ${isFeatured ? 'line-clamp-4' : 'line-clamp-2'} text-sm`}>
                          {article.excerpt}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {ctaText && settings.cta_link && (
          <div className="text-center mt-8">
            <Button asChild>
              <Link to={settings.cta_link}>
                {ctaText}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
