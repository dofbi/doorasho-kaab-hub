import { useState, useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { 
  BookOpen, 
  Download, 
  Search,
  FileText,
  Scale,
  Shield,
  ChevronRight,
  ExternalLink,
  Loader2,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Layout } from "@/components/layout/Layout";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useResourcesPageSettings } from "@/hooks/useSiteSettings";
import { useSystemPageSections, SYSTEM_PAGE_SLUGS } from "@/hooks/useSystemPageSections";
import { SectionRenderer } from "@/components/sections";
import { HeroSection } from "@/components/shared/HeroSection";

const categoryIcons: Record<string, React.ElementType> = {
  Laws: Scale,
  Guidelines: BookOpen,
  Policies: Shield,
  Reports: FileText,
  Manuals: FileText,
};

export default function Resources() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "All");
  const [selectedSource, setSelectedSource] = useState(searchParams.get("source") || "All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const openSearch = () => {
    setSearchOpen(true);
    setTimeout(() => searchInputRef.current?.focus(), 0);
  };

  const clearAndCloseSearch = () => {
    setSearchQuery("");
    setSearchOpen(false);
  };

  // Sync URL param to state when it changes externally (e.g. footer link click)
  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat && cat !== selectedCategory) {
      setSelectedCategory(cat);
    }
    const src = searchParams.get("source");
    if (src && src !== selectedSource) {
      setSelectedSource(src);
    }
  }, [searchParams]);

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    if (category === "All") {
      searchParams.delete("category");
    } else {
      searchParams.set("category", category);
    }
    setSearchParams(searchParams, { replace: true });
  };
  const handleSourceChange = (source: string) => {
    setSelectedSource(source);
    if (source === "All") {
      searchParams.delete("source");
    } else {
      searchParams.set("source", source);
    }
    setSearchParams(searchParams, { replace: true });
  };
  const { language } = useLanguage();
  const { data: pageSettings } = useResourcesPageSettings();
  const { data: additionalSections = [] } = useSystemPageSections(SYSTEM_PAGE_SLUGS.resources);

  // Get localized text helper
  const getText = (en: string | undefined, so: string | undefined) => {
    return language === "so" && so ? so : en || "";
  };

  const hero = pageSettings?.hero;
  const categories = pageSettings?.categories?.filter(c => c.visible) || [];

  const { data: resources, isLoading } = useQuery({
    queryKey: ["public-resources"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_items")
        .select("*")
        .eq("content_type", "resource")
        .eq("is_published", true)
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  // Extract unique sources from resources
  const uniqueSources = Array.from(
    new Set(
      resources
        ?.map(r => (r.metadata as Record<string, any> | null)?.source as string | undefined)
        .filter(Boolean) as string[]
    )
  ).sort();

  // Counts per category
  const categoryCounts: Record<string, number> = {};
  categoryCounts["All"] = resources?.length ?? 0;
  categories.forEach(c => {
    categoryCounts[c.key] = resources?.filter(r => r.category === c.key).length ?? 0;
  });

  // Counts per source
  const sourceCounts: Record<string, number> = {};
  uniqueSources.forEach(s => {
    sourceCounts[s] = resources?.filter(r => (r.metadata as Record<string, any> | null)?.source === s).length ?? 0;
  });

  const filteredResources = resources?.filter(resource => {
    const categoryMatch = selectedCategory === "All" || resource.category === selectedCategory;
    const meta = resource.metadata as Record<string, any> | null;
    const sourceMatch = selectedSource === "All" || meta?.source === selectedSource;
    const searchMatch = resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                       resource.excerpt?.toLowerCase().includes(searchQuery.toLowerCase());
    return categoryMatch && sourceMatch && searchMatch;
  }) ?? [];

  const getMetadata = (resource: typeof resources extends (infer T)[] | null | undefined ? T : never) => {
    const metadata = resource.metadata as Record<string, string | number | boolean | null> | null;
    return {
      file_url: metadata?.file_url as string | undefined,
      file_size: metadata?.file_size as string | undefined,
      file_type: metadata?.file_type as string | undefined,
      source: metadata?.source as string | undefined,
      source_url: metadata?.source_url as string | undefined,
      updated_date: metadata?.updated_date as string | undefined,
      title_so: metadata?.title_so as string | undefined,
      excerpt_so: metadata?.excerpt_so as string | undefined,
      document_language: metadata?.document_language as string | undefined,
    };
  };

  return (
    <Layout>
      {/* Hero */}
      <HeroSection hero={hero}>
          <h1 className="text-3xl lg:text-4xl font-bold">{getText(hero?.title, hero?.title_so) || "Resources"}</h1>
          <p className="mt-2 text-white/90 max-w-2xl">
            {getText(hero?.subtitle, hero?.subtitle_so) || "Access official election laws, guidelines, policies, and educational materials."}
          </p>
      </HeroSection>

      {/* Search & Filters */}
      <section className="border-b border-border bg-card">
        <div className="container-app py-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            {/* Search (icon-only, expands on click) */}
            <div className="shrink-0">
              {!searchOpen && searchQuery === "" ? (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={openSearch}
                  aria-label={language === "so" ? "Raadi" : "Search"}
                >
                  <Search className="h-5 w-5" />
                </Button>
              ) : (
                <div className={cn(
                  "relative transition-all duration-200",
                  "w-full sm:w-64"
                )}>
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    ref={searchInputRef}
                    type="text"
                    placeholder={language === "so" ? "Raadi agabka..." : "Search resources..."}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onBlur={() => {
                      if (searchQuery === "") setSearchOpen(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        clearAndCloseSearch();
                      }
                    }}
                    className="pl-10 pr-10"
                  />
                  {searchQuery !== "" && (
                    <button
                      type="button"
                      onClick={clearAndCloseSearch}
                      aria-label={language === "so" ? "Tirtir" : "Clear"}
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Category Filter */}
            <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
              {categories.map((category) => (
                <button
                  key={category.key}
                  onClick={() => handleCategoryChange(category.key)}
                  className={cn(
                    "shrink-0 px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                    selectedCategory === category.key
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {getText(category.label, category.label_so)}
                  <span className="ml-1 opacity-70">({categoryCounts[category.key] ?? 0})</span>
                </button>
              ))}
             </div>

              {/* Source Filter */}
              {uniqueSources.length > 0 && (
                <Select value={selectedSource} onValueChange={handleSourceChange}>
                  <SelectTrigger className="w-[180px] shrink-0">
                    <SelectValue placeholder={language === "so" ? "Isha" : "Source"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      value="All"
                      className={cn(
                        "focus:bg-secondary focus:text-secondary-foreground hover:bg-secondary hover:text-secondary-foreground",
                        selectedSource === "All" ? "font-extrabold" : "font-medium"
                      )}
                    >
                      {language === "so" ? "Dhammaan Ilaha" : "All Sources"}
                      <span className={cn("ml-1", selectedSource === "All" ? "text-muted-foreground/60" : "text-muted-foreground")}>
                        ({resources?.length ?? 0})
                      </span>
                    </SelectItem>
                    {uniqueSources.map((source) => {
                      const isSel = selectedSource === source;
                      return (
                        <SelectItem
                          key={source}
                          value={source}
                          className={cn(
                            "focus:bg-secondary focus:text-secondary-foreground hover:bg-secondary hover:text-secondary-foreground",
                            isSel ? "font-extrabold" : "font-medium"
                          )}
                        >
                          {source}
                          <span className={cn("ml-1", isSel ? "text-muted-foreground/60" : "text-muted-foreground")}>
                            ({sourceCounts[source] ?? 0})
                          </span>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              )}
           </div>
        </div>
      </section>

      {/* Resources Grid */}
      <section className="container-app py-8 lg:py-12">
        {!isLoading && (
          <p className="text-sm text-muted-foreground mb-4">
            {language === "so"
              ? `Soo bandhig ${filteredResources.length} ka mid ah ${resources?.length ?? 0} agab`
              : `Showing ${filteredResources.length} of ${resources?.length ?? 0} resources`}
          </p>
        )}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium text-foreground">
              {language === "so" ? "Ma jiraan agab la helay" : "No resources found"}
            </p>
            <p className="text-muted-foreground mt-1">
              {language === "so" ? "Isku day inaad wax ka baddasho raadintaada" : "Try adjusting your search or filter criteria"}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((resource) => {
              const Icon = categoryIcons[resource.category || ""] || FileText;
              const meta = getMetadata(resource);

              return (
                <Link
                  to={`/resources/${resource.slug || resource.id}`}
                  key={resource.id}
                  className="card-elevated rounded-xl overflow-hidden group flex flex-col"
                >
                  {/* Card Header with Icon */}
                  <div className="p-5 pb-3 flex items-start gap-4">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-xs font-medium text-secondary">{resource.category}</span>
                        {meta.document_language && (
                          <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-primary text-secondary-foreground">
                            {meta.document_language}
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                        {language === "so" && meta?.title_so ? meta.title_so : resource.title}
                      </h3>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="px-5 pb-3 flex-1">
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {language === "so" && meta?.excerpt_so ? meta.excerpt_so : resource.excerpt}
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div className="px-5 pb-4 pt-2 border-t border-border mt-auto">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {meta.file_type && (
                          <span className="px-2 py-0.5 rounded uppercase font-medium bg-secondary text-secondary-foreground">{meta.file_type}</span>
                        )}
                        {meta.file_size && <span>{meta.file_size}</span>}
                        {meta.source && (
                          <span className="truncate max-w-[120px] bg-primary text-primary-foreground rounded-full px-[8px] py-[2px]">{meta.source}</span>
                        )}
                      </div>
                      <div className="flex gap-1">
                        {meta.file_url && (
                          <>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" asChild>
                              <a href={meta.file_url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </Button>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" asChild>
                              <a href={meta.file_url} download onClick={(e) => e.stopPropagation()}>
                                <Download className="h-4 w-4" />
                              </a>
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Quick Links */}
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          <Link to="/privacy-policy" className="card-elevated p-5 flex items-center gap-4 group">
            <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
              <Shield className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-foreground group-hover:text-primary transition-colors">
                {language === "so" ? "Siyaasadda Gaarsiimaynta" : "Privacy Policy"}
              </h4>
              <p className="text-sm text-muted-foreground">
                {language === "so" ? "Sida aan u ilaalineyno xogtaada" : "How we protect your data"}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </Link>
          <Link to="/terms-of-service" className="card-elevated p-5 flex items-center gap-4 group">
            <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
              <FileText className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-foreground group-hover:text-primary transition-colors">
                {language === "so" ? "Shuruudaha Isticmaalka" : "Terms of Use"}
              </h4>
              <p className="text-sm text-muted-foreground">
                {language === "so" ? "Shuruudaha isticmaalka maddalka" : "Platform usage terms"}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          </Link>
        </div>
      </section>

      {/* Additional Sections */}
      {additionalSections.map(section => (
        <SectionRenderer key={section.id} section={section} />
      ))}
    </Layout>
  );
}