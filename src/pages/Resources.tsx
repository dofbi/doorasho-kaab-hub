import { useState, useEffect } from "react";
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
  Filter,
  ChevronRight,
  ExternalLink,
  Loader2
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
    };
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero text-primary-foreground py-12 lg:py-16">
        <div className="container-app">
          <h1 className="text-3xl lg:text-4xl font-bold">{getText(hero?.title, hero?.title_so) || "Resources"}</h1>
          <p className="mt-2 text-primary-foreground/80 max-w-2xl">
            {getText(hero?.subtitle, hero?.subtitle_so) || "Access official election laws, guidelines, policies, and educational materials."}
          </p>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="border-b border-border bg-card sticky top-16 z-40">
        <div className="container-app py-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder={language === "so" ? "Raadi agabka..." : "Search resources..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Category Filter */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
              <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
              {categories.map((category) => (
                <button
                  key={category.key}
                  onClick={() => handleCategoryChange(category.key)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                    selectedCategory === category.key
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {getText(category.label, category.label_so)}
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
                    <SelectItem value="All">{language === "so" ? "Dhammaan Ilaha" : "All Sources"}</SelectItem>
                    {uniqueSources.map((source) => (
                      <SelectItem key={source} value={source}>
                        {source}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
           </div>
        </div>
      </section>

      {/* Resources Grid */}
      <section className="container-app py-8 lg:py-12">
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
          <div className="grid gap-4 md:grid-cols-2">
            {filteredResources.map((resource) => {
              const Icon = categoryIcons[resource.category || ""] || FileText;
              const meta = getMetadata(resource);

              return (
                <Link
                  to={`/resources/${resource.slug || resource.id}`}
                  key={resource.id}
                  className="card-elevated p-5 flex gap-4 group"
                >
                  <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-medium text-secondary">{resource.category}</span>
                        <h3 className="font-semibold text-foreground mt-1 group-hover:text-primary transition-colors">
                          {language === "so" && meta?.title_so ? meta.title_so : resource.title}
                        </h3>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{language === "so" && meta?.excerpt_so ? meta.excerpt_so : resource.excerpt}</p>
                    {meta.source && (
                      <p className="text-xs mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                        <span className="text-primary/70">{language === "so" ? "Isha" : "Source"}:</span>
                        {meta.source_url ? (
                          <a 
                            href={meta.source_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="font-semibold hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {meta.source}
                          </a>
                        ) : (
                          <span className="font-semibold">{meta.source}</span>
                        )}
                      </p>
                    )}
                    {meta.updated_date && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {language === 'so' ? 'La cusbooneysiiyey' : 'Updated'}: {format(new Date(meta.updated_date), 'PP')}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        {meta.file_type && (
                          <span className="px-2 py-0.5 rounded bg-muted">{meta.file_type}</span>
                        )}
                        {meta.file_size && <span>{meta.file_size}</span>}
                      </div>
                      <div className="flex gap-2">
                        {meta.file_url && (
                          <>
                            <Button variant="ghost" size="sm" asChild>
                              <a href={meta.file_url} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            </Button>
                            <Button variant="ghost" size="sm" asChild>
                              <a href={meta.file_url} download>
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
          <Link to="/accessibility" className="card-elevated p-5 flex items-center gap-4 group">
            <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-foreground group-hover:text-primary transition-colors">
                {language === "so" ? "Helitaanka" : "Accessibility"}
              </h4>
              <p className="text-sm text-muted-foreground">
                {language === "so" ? "Ballanqaadkayaga helitaanka" : "Our commitment to access"}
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