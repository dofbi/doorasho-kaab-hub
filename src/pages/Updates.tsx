import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { 
  Newspaper, 
  MapPin,
  Globe,
  Bell,
  ChevronRight,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { toast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUpdatesPageSettings } from "@/hooks/useSiteSettings";
import { useSystemPageSections, SYSTEM_PAGE_SLUGS } from "@/hooks/useSystemPageSections";
import { SectionRenderer } from "@/components/sections";
import { HeroSection } from "@/components/shared/HeroSection";
import { withCacheBust } from "@/lib/optimizeImage";

const ITEMS_PER_PAGE = 9;

export default function Updates() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedRegion, setSelectedRegion] = useState("All Regions");
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const { t, language } = useLanguage();
  const { data: pageSettings } = useUpdatesPageSettings();
  const { data: additionalSections = [] } = useSystemPageSections(SYSTEM_PAGE_SLUGS.updates);

  // Get localized text helper
  const getText = (en: string | undefined, so: string | undefined) => {
    return language === "so" && so ? so : en || "";
  };

  const hero = pageSettings?.hero;
  const categories = pageSettings?.categories?.filter(c => c.visible) || [];
  const regions = pageSettings?.regions?.filter(r => r.visible) || [];

  const { data: updates, isLoading } = useQuery({
    queryKey: ["public-news"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_items")
        .select("*")
        .eq("content_type", "news")
        .eq("is_published", true)
        .order("published_at", { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  const getMetadata = (item: typeof updates extends (infer T)[] | null | undefined ? T : never) => {
    const metadata = item.metadata as Record<string, string | number | boolean | null> | null;
    return {
      region: (metadata?.region as string) || "National",
      featured: (metadata?.featured as boolean) || false,
    };
  };

  const filteredUpdates = updates?.filter(update => {
    const meta = getMetadata(update);
    const categoryMatch = selectedCategory === "All" || update.category === selectedCategory;
    const regionMatch = selectedRegion === "All Regions" || meta.region === selectedRegion || meta.region === "National";
    return categoryMatch && regionMatch;
  }) ?? [];

  const featuredUpdates = filteredUpdates.filter(u => getMetadata(u).featured);
  const regularUpdates = filteredUpdates.filter(u => !getMetadata(u).featured);
  const visibleRegularUpdates = regularUpdates.slice(0, visibleCount);
  const hasMore = visibleCount < regularUpdates.length;

  return (
    <Layout>
      {/* Hero */}
      <HeroSection hero={hero}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold">{getText(hero?.title, hero?.title_so) || t("updates.title")}</h1>
              <p className="mt-2 text-white/90 max-w-2xl">
                {getText(hero?.subtitle, hero?.subtitle_so) || t("updates.subtitle")}
              </p>
            </div>
            <Button 
              variant="hero-outline" 
              className="hidden sm:flex"
              onClick={() => toast({ title: t("updates.comingSoon") })}
            >
              <Bell className="h-4 w-4 mr-2" />
              {t("updates.subscribeAlerts")}
            </Button>
          </div>
      </HeroSection>

      {/* Filters */}
      <section className="border-b border-border bg-card">
        <div className="container-app py-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Category Filter */}
            <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
              {categories.map((category) => (
                <button
                  key={category.key}
                  onClick={() => { setSelectedCategory(category.key); setVisibleCount(ITEMS_PER_PAGE); }}
                  className={cn(
                    "shrink-0 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                    selectedCategory === category.key
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {getText(category.label, category.label_so)}
                </button>
              ))}
            </div>

            {/* Region Filter */}
            <div className="flex items-center gap-2 sm:ml-auto">
              <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
              <select
                value={selectedRegion}
                onChange={(e) => { setSelectedRegion(e.target.value); setVisibleCount(ITEMS_PER_PAGE); }}
                className="bg-muted text-foreground text-sm rounded-lg px-3 py-1.5 border-0 focus:ring-2 focus:ring-primary"
              >
                {regions.map((region) => (
                  <option key={region.key} value={region.key}>
                    {getText(region.label, region.label_so)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="container-app py-8 lg:py-12">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredUpdates.length === 0 ? (
          <div className="text-center py-12">
            <Newspaper className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium text-foreground">{t("updates.noUpdatesFound")}</p>
            <p className="text-muted-foreground mt-1">{t("updates.checkBackSoon")}</p>
          </div>
        ) : (
          <>
            {/* Featured */}
            {featuredUpdates.length > 0 && (
              <div className="mb-10">
                <h2 className="text-lg font-semibold text-foreground mb-4">{t("updates.featured")}</h2>
                <div className="grid gap-6 md:grid-cols-2">
                  {featuredUpdates.map((update) => (
                    <Link key={update.id} to={`/updates/${update.slug || update.id}`}>
                      <article className="card-elevated overflow-hidden group cursor-pointer h-full">
                        <div className="aspect-video bg-muted relative">
                          {update.featured_image ? (
                            <img 
                              src={withCacheBust(update.featured_image, update.updated_at)} 
                              alt={update.title}
                              className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <Newspaper className="h-12 w-12 text-primary/40" />
                            </div>
                          )}
                        </div>
                        <div className="p-5">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="status-chip status-verified">{update.category}</span>
                            <span className="text-muted-foreground">
                              {update.published_at 
                                ? formatDistanceToNow(new Date(update.published_at), { addSuffix: true })
                                : formatDistanceToNow(new Date(update.created_at), { addSuffix: true })
                              }
                            </span>
                          </div>
                          <h3 className="mt-3 font-semibold text-foreground text-lg line-clamp-2 group-hover:text-primary transition-colors">
                            {update.title}
                          </h3>
                          <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{update.excerpt}</p>
                          <div className="mt-4 flex items-center text-sm font-medium text-primary">
                            {t("common.readMore")}
                            <ChevronRight className="h-4 w-4 ml-1 group-hover:ml-2 transition-all" />
                          </div>
                        </div>
                      </article>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Regular Updates */}
            {regularUpdates.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-foreground mb-4">{t("updates.title")}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {visibleRegularUpdates.map((update) => {
                    const meta = getMetadata(update);
                    return (
                      <Link key={update.id} to={`/updates/${update.slug || update.id}`}>
                        <article className="card-elevated overflow-hidden group cursor-pointer h-full">
                          <div className="aspect-video bg-muted relative">
                            {update.featured_image ? (
                              <img 
                                src={withCacheBust(update.featured_image, update.updated_at)} 
                                alt={update.title}
                                className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <div className="absolute inset-0 flex items-center justify-center">
                                <Newspaper className="h-12 w-12 text-primary/40" />
                              </div>
                            )}
                          </div>
                          <div className="p-5">
                            <div className="flex items-center gap-2 text-xs">
                              <span className="status-chip status-verified">{update.category}</span>
                              <span className="flex items-center gap-1 text-muted-foreground">
                                <MapPin className="h-3 w-3" />
                                {meta.region}
                              </span>
                              <span className="text-muted-foreground">
                                {update.published_at 
                                  ? formatDistanceToNow(new Date(update.published_at), { addSuffix: true })
                                  : formatDistanceToNow(new Date(update.created_at), { addSuffix: true })
                                }
                              </span>
                            </div>
                            <h3 className="mt-3 font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                              {update.title}
                            </h3>
                            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{update.excerpt}</p>
                            <div className="mt-4 flex items-center text-sm font-medium text-primary">
                              {t("common.readMore")}
                              <ChevronRight className="h-4 w-4 ml-1 group-hover:ml-2 transition-all" />
                            </div>
                          </div>
                        </article>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {/* Load More / Count */}
        {filteredUpdates.length > 0 && (
          <div className="mt-8 text-center">
            {hasMore ? (
              <Button
                variant="outline"
                size="lg"
                onClick={() => setVisibleCount(prev => prev + ITEMS_PER_PAGE)}
              >
                {t("updates.loadMore") || "Load More"} ({regularUpdates.length - visibleCount} {t("updates.remaining") || "remaining"})
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">
                {t("updates.allUpdatesShown")} ({filteredUpdates.length})
              </p>
            )}
          </div>
        )}
      </section>

      {/* Additional Sections */}
      {additionalSections.map(section => (
        <SectionRenderer key={section.id} section={section} />
      ))}
    </Layout>
  );
}