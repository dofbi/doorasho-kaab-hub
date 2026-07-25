import { useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Calendar, MapPin, Share2, Loader2, Newspaper, ExternalLink, ZoomIn } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { sanitizeHtml } from "@/lib/sanitize";
import { withCacheBust } from "@/lib/optimizeImage";
import { ImageLightbox, type LightboxImage } from "@/components/shared/ImageLightbox";

export default function ArticleDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLanguage();
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const { data: article, isLoading, error } = useQuery({
    queryKey: ["article", slug],
    queryFn: async () => {
      // Try slug first, then fall back to id
      let { data, error } = await supabase
        .from("content_items")
        .select("*")
        .eq("slug", slug!)
        .eq("content_type", "news")
        .eq("is_published", true)
        .maybeSingle();

      if (!data && !error) {
        ({ data, error } = await supabase
          .from("content_items")
          .select("*")
          .eq("id", slug!)
          .eq("content_type", "news")
          .eq("is_published", true)
          .maybeSingle());
      }

      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });

  const getMetadata = () => {
    const metadata = article?.metadata as Record<string, string | number | boolean | null> | null;
    return {
      region: (metadata?.region as string) || "National",
      source: (metadata?.source as string) || null,
      source_url: (metadata?.source_url as string) || null,
    };
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: article?.title,
          text: article?.excerpt || "",
          url: window.location.href,
        });
      } catch {
        // User cancelled or share failed
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link copied",
        description: "Article link has been copied to your clipboard.",
      });
    }
  };

  const { cleanedBody, galleryImages } = useMemo(() => {
    const body = article?.body;
    if (!body) return { cleanedBody: "", galleryImages: [] as LightboxImage[] };
    const safe = sanitizeHtml(body);
    if (typeof window === "undefined") return { cleanedBody: safe, galleryImages: [] as LightboxImage[] };
    try {
      const doc = new DOMParser().parseFromString(`<div id="root">${safe}</div>`, "text/html");
      const root = doc.getElementById("root")!;
      const imgs = Array.from(root.querySelectorAll("img"));
      const collected: LightboxImage[] = [];
      imgs.forEach((img) => {
        const src = img.getAttribute("src");
        if (!src) return;
        const alt = img.getAttribute("alt") || undefined;
        const figure = img.closest("figure");
        let caption: string | undefined;
        if (figure) {
          const cap = figure.querySelector("figcaption");
          caption = cap?.textContent?.trim() || undefined;
          figure.remove();
        } else {
          img.remove();
        }
        collected.push({ src, alt, caption });
      });
      return { cleanedBody: root.innerHTML, galleryImages: collected };
    } catch {
      return { cleanedBody: safe, galleryImages: [] as LightboxImage[] };
    }
  }, [article?.body]);


  if (isLoading) {
    return (
      <Layout>
        <div className="container-app py-12 flex items-center justify-center min-h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  if (error || !article) {
    return (
      <Layout>
        <div className="container-app py-12 text-center min-h-[50vh] flex flex-col items-center justify-center">
          <Newspaper className="h-12 w-12 text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">{t("updates.articleNotFound")}</h1>
          <p className="text-muted-foreground mb-6">
            {t("updates.articleNotFoundMessage")}
          </p>
          <Button asChild>
            <Link to="/updates">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t("updates.backToUpdates")}
            </Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const meta = getMetadata();
  const displayDate = article.published_at 
    ? new Date(article.published_at) 
    : new Date(article.created_at);

  const { cleanedBody, galleryImages } = useMemo(() => {
    if (!article.body) return { cleanedBody: "", galleryImages: [] as LightboxImage[] };
    const safe = sanitizeHtml(article.body);
    if (typeof window === "undefined") return { cleanedBody: safe, galleryImages: [] as LightboxImage[] };
    try {
      const doc = new DOMParser().parseFromString(`<div id="root">${safe}</div>`, "text/html");
      const root = doc.getElementById("root")!;
      const imgs = Array.from(root.querySelectorAll("img"));
      const collected: LightboxImage[] = [];
      imgs.forEach((img) => {
        const src = img.getAttribute("src");
        if (!src) return;
        const alt = img.getAttribute("alt") || undefined;
        const figure = img.closest("figure");
        let caption: string | undefined;
        if (figure) {
          const cap = figure.querySelector("figcaption");
          caption = cap?.textContent?.trim() || undefined;
          figure.remove();
        } else {
          img.remove();
        }
        collected.push({ src, alt, caption });
      });
      return { cleanedBody: root.innerHTML, galleryImages: collected };
    } catch {
      return { cleanedBody: safe, galleryImages: [] as LightboxImage[] };
    }
  }, [article.body]);

  return (
    <Layout>
      <article className="container-app max-w-4xl py-8 lg:py-12">
        {/* Back Link */}
        <Link 
          to="/updates" 
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          {t("updates.backToUpdates")}
        </Link>

        {/* Category & Meta */}
        <div className="flex flex-wrap items-center gap-3 text-sm mb-4">
          {article.category && (
            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary font-medium">
              {article.category}
            </span>
          )}
          <span className="flex items-center gap-1 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {meta.region}
          </span>
          <span className="flex items-center gap-1 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            {format(displayDate, "MMMM d, yyyy")}
          </span>
        </div>

        {/* Title */}
        <h1 className="text-3xl lg:text-4xl font-bold text-foreground leading-tight mb-4">
          {article.title}
        </h1>

        {/* Excerpt */}
        {article.excerpt && (
          <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
            {article.excerpt}
          </p>
        )}

        {/* Share Button */}
        <div className="flex items-center gap-2 mb-8 pb-6 border-b border-border">
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="h-4 w-4 mr-1" />
            Share
          </Button>
        </div>

        {/* Featured Image */}
        {article.featured_image ? (
          <div className="mb-8 rounded-xl overflow-hidden">
            <img
              src={withCacheBust(article.featured_image, article.updated_at)}
              alt={article.title}
              className="w-full h-auto max-h-[500px] object-cover"
            />
          </div>
        ) : (
          <div className="mb-8 rounded-xl overflow-hidden bg-gradient-to-br from-primary/10 to-secondary/10 aspect-video flex items-center justify-center">
            <Newspaper className="h-16 w-16 text-primary/30" />
          </div>
        )}

        {/* Article Body */}
        {article.body ? (
          <div
            className="prose prose-lg dark:prose-invert max-w-none
              prose-headings:font-bold prose-headings:text-foreground
              prose-p:text-muted-foreground prose-p:leading-relaxed
              prose-a:text-primary prose-a:no-underline hover:prose-a:underline
              prose-strong:text-foreground
              prose-img:rounded-lg prose-img:shadow-md
              prose-blockquote:border-l-primary prose-blockquote:bg-muted/50 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg
              prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm
              prose-ul:text-muted-foreground prose-ol:text-muted-foreground
              prose-li:marker:text-primary"
            dangerouslySetInnerHTML={{ __html: cleanedBody }}
          />
        ) : (
          <p className="text-muted-foreground">No content available.</p>
        )}

        {/* Image Gallery */}
        {galleryImages.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-semibold text-foreground mb-4">Gallery</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {galleryImages.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setOpenIdx(i)}
                  className="group relative aspect-square overflow-hidden rounded-lg bg-muted shadow-sm hover:shadow-lg transition-all"
                >
                  <img
                    src={img.src}
                    alt={img.alt || ""}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <ZoomIn className="h-8 w-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </button>
              ))}
            </div>
            <ImageLightbox
              open={openIdx !== null}
              onOpenChange={(o) => !o && setOpenIdx(null)}
              images={galleryImages}
              index={openIdx ?? 0}
              onIndexChange={setOpenIdx}
            />
          </div>
        )}

        {/* Source Attribution */}
        {meta.source && (
          <div className="mt-8 p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">{t("content.source")}:</span>
              {meta.source_url ? (
                <a 
                  href={meta.source_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline inline-flex items-center gap-1"
                >
                  {meta.source}
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <span className="text-foreground font-medium">{meta.source}</span>
              )}
            </div>
          </div>
        )}

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="mt-12 pt-6 border-t border-border">
            <div className="flex flex-wrap gap-2">
              <span className="text-sm text-muted-foreground mr-2">Tags:</span>
              {article.tags.map((tag) => (
                <span key={tag} className="px-2 py-1 bg-muted rounded text-sm text-muted-foreground">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </article>
    </Layout>
  );
}
