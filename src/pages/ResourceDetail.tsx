import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Calendar, Check, Copy, Download, ExternalLink, Facebook, FileText, Globe, Linkedin, Loader2, Mail, Maximize2, MessageCircle, Minimize2, Send, Share2, Twitter, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { sanitizeHtml } from "@/lib/sanitize";
import { withCacheBust } from "@/lib/optimizeImage";
import { toast } from "sonner";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

export default function ResourceDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { t, language } = useLanguage();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isFullscreen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isFullscreen]);

  const { data: resource, isLoading, error } = useQuery({
    queryKey: ["resource", slug],
    queryFn: async () => {
      // Try slug first, then fall back to id
      let { data, error } = await supabase
        .from("content_items")
        .select("*")
        .eq("slug", slug!)
        .eq("content_type", "resource")
        .eq("is_published", true)
        .maybeSingle();

      if (!data && !error) {
        ({ data, error } = await supabase
          .from("content_items")
          .select("*")
          .eq("id", slug!)
          .eq("content_type", "resource")
          .eq("is_published", true)
          .maybeSingle());
      }

      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });

  const getMetadata = () => {
    const metadata = resource?.metadata as Record<string, string | number | boolean | null> | null;
    return {
      file_url: (metadata?.file_url as string) || null,
      file_size: (metadata?.file_size as string) || null,
      file_type: (metadata?.file_type as string) || null,
      source: (metadata?.source as string) || null,
      source_url: (metadata?.source_url as string) || null,
      updated_date: (metadata?.updated_date as string) || null,
      title_so: (metadata?.title_so as string) || null,
      excerpt_so: (metadata?.excerpt_so as string) || null,
      document_language: (metadata?.document_language as string) || null,
    };
  };

  const metaForHead = (resource?.metadata ?? null) as Record<string, string | null> | null;
  const metaTitle = (language === "so" && metaForHead?.title_so) || resource?.title || "";
  const metaExcerpt = (language === "so" && metaForHead?.excerpt_so) || resource?.excerpt || "";
  useDocumentMeta({
    title: metaTitle ? `${metaTitle} | Doorasho Kaab` : undefined,
    description: metaExcerpt || undefined,
    image: resource?.featured_image || undefined,
    type: "article",
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="container-app py-12 flex items-center justify-center min-h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  if (error || !resource) {
    return (
      <Layout>
        <div className="container-app py-12 text-center min-h-[50vh] flex flex-col items-center justify-center">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">
            {language === "so" ? "Agabka lama helin" : "Resource Not Found"}
          </h1>
          <p className="text-muted-foreground mb-6">
            {language === "so" 
              ? "Agabka aad raadinaysay ma jiro ama waa la tirtiray." 
              : "The resource you're looking for doesn't exist or has been removed."}
          </p>
          <Button asChild>
            <Link to="/resources">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {language === "so" ? "Ku laabo Agabka" : "Back to Resources"}
            </Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const meta = getMetadata();
  const displayDate = resource.published_at 
    ? new Date(resource.published_at) 
    : new Date(resource.created_at);

  const shareTitle = language === "so" && meta.title_so ? meta.title_so : resource.title;
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareText = resource?.excerpt || "";
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(shareTitle || "");
  const encodedText = encodeURIComponent(shareText);

  const socialLinks = [
    { name: "Facebook", icon: Facebook, url: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, color: "hover:bg-[#1877F2]/10 hover:text-[#1877F2]" },
    { name: "Twitter", icon: Twitter, url: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`, color: "hover:bg-foreground/10 hover:text-foreground" },
    { name: "WhatsApp", icon: MessageCircle, url: `https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`, color: "hover:bg-[#25D366]/10 hover:text-[#25D366]" },
    { name: "LinkedIn", icon: Linkedin, url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, color: "hover:bg-[#0A66C2]/10 hover:text-[#0A66C2]" },
    { name: "Telegram", icon: Send, url: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`, color: "hover:bg-[#229ED9]/10 hover:text-[#229ED9]" },
    { name: "Email", icon: Mail, url: `mailto:?subject=${encodedTitle}&body=${encodedText}%20${encodedUrl}`, color: "hover:bg-primary/10 hover:text-primary" },
  ];

  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  const handleNativeShare = async () => {
    if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
      toast.info(
        language === "so"
          ? "Wadaagista nidaamka lama taageero — isticmaal doorashooyinka hoose."
          : "Device sharing isn't available — use the options below."
      );
      return;
    }
    try {
      await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
      setShareOpen(false);
    } catch (err) {
      // Ignore user cancellation; surface real failures with a fallback hint
      const e = err as { name?: string };
      if (e?.name === "AbortError") return;
      toast.error(
        language === "so"
          ? "Wadaagistu way fashilantay — isticmaal doorashooyinka hoose."
          : "Sharing failed — use the options below."
      );
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success(language === "so" ? "Link-ka waa la koobiyeeyay" : "Link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(language === "so" ? "Koobiyeenta way fashilantay" : "Unable to copy");
    }
  };

  return (
    <Layout>
      <article className="container-app max-w-4xl py-8 lg:py-12">
        {/* Back Link */}
        <Link 
          to="/resources" 
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          {language === "so" ? "Ku laabo Agabka" : "Back to Resources"}
        </Link>

        {/* Category & Meta */}
        <div className="flex flex-wrap items-center gap-3 text-sm mb-4">
          {resource.category && (
            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary font-medium">
              {resource.category}
            </span>
          )}
          {meta.document_language && (
            <span className="px-3 py-1 rounded-full font-medium inline-flex items-center gap-1 bg-primary text-secondary-foreground">
              <Globe className="h-3.5 w-3.5" />
              {meta.document_language}
            </span>
          )}
          {meta.file_type && (
            <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground uppercase text-xs font-medium">
              {meta.file_type}
            </span>
          )}
          {meta.file_size && (
            <span className="text-muted-foreground">{meta.file_size}</span>
          )}
          <span className="flex items-center gap-1 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            {format(displayDate, "MMMM d, yyyy")}
          </span>
        </div>

        {/* Title */}
        <h1 className="text-3xl lg:text-4xl font-bold text-foreground leading-tight mb-4">
          {language === "so" && meta.title_so ? meta.title_so : resource.title}
        </h1>

        {/* Excerpt */}
        {resource.excerpt && (
          <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
            {language === "so" && meta.excerpt_so ? meta.excerpt_so : resource.excerpt}
          </p>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 mb-8 pb-6 border-b border-border">
          {meta.file_url && (
            <>
              <Button asChild>
                <a href={meta.file_url} download>
                  <Download className="h-4 w-4 mr-2" />
                  {language === "so" ? "Soo Degso" : "Download"}
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a href={meta.file_url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  {language === "so" ? "Fur Daaqad Cusub" : "Open in New Tab"}
                </a>
              </Button>
            </>
          )}
          <Button variant="outline" onClick={() => setShareOpen(true)}>
            <Share2 className="h-4 w-4 mr-2" />
            {language === "so" ? "Wadaag" : "Share"}
          </Button>
        </div>

        {/* Featured Image */}
        {resource.featured_image && (
          <div className="mb-8 rounded-xl overflow-hidden bg-muted">
            <img
              src={withCacheBust(resource.featured_image, resource.updated_at)}
              alt={resource.title}
              className="w-full h-auto max-h-[80vh] object-contain mx-auto"
            />
          </div>
        )}

        {resource.body ? (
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
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(resource.body) }}
          />
        ) : null}

        {/* Embedded Document Preview */}
        {meta.file_url && (
          <>
            {/* Inline Preview */}
            {!isFullscreen && (
              <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-foreground">
                    {language === "so" ? "Daawo Dukumentiga" : "Document Preview"}
                  </h2>
                  <Button variant="outline" size="sm" onClick={() => setIsFullscreen(true)}>
                    <Maximize2 className="h-4 w-4 mr-2" />
                    {language === "so" ? "Buuxi Shaashadda" : "Full Screen"}
                  </Button>
                </div>
                <div className="border border-border rounded-xl overflow-hidden bg-muted/30">
                  <iframe
                    src={`https://docs.google.com/gview?url=${encodeURIComponent(meta.file_url)}&embedded=true`}
                    className="w-full h-[60vh] sm:h-[70vh] min-h-[400px]"
                    title={resource.title}
                    allow="autoplay"
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  {language === "so"
                    ? "Haddii dukumentiga aan soo muuqan, fadlan soo degso si aad u aragto."
                    : "If the document doesn't load, please download it to view."}
                </p>
              </div>
            )}

            {/* Fullscreen Overlay */}
            {isFullscreen && (
              <div className="fixed inset-0 z-[1100] bg-background flex flex-col" style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}>
                <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-card shrink-0 gap-2">
                  <h2 className="text-xs sm:text-sm font-semibold text-foreground truncate min-w-0 flex-1">
                    {language === "so" && getMetadata().title_so ? getMetadata().title_so : resource.title}
                  </h2>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button variant="outline" size="icon" className="h-8 w-8" asChild>
                      <a href={meta.file_url} download>
                        <Download className="h-4 w-4" />
                      </a>
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsFullscreen(false)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex-1 min-h-0">
                  <iframe
                    src={`https://docs.google.com/gview?url=${encodeURIComponent(meta.file_url)}&embedded=true`}
                    className="w-full h-full border-0"
                    title={resource.title}
                    allow="autoplay"
                  />
                </div>
              </div>
            )}
          </>
        )}

        {/* Source Attribution & Updated Date */}
        {(meta.source || meta.updated_date) && (
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {meta.source && (
              <span className="text-xs inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                <span className="text-primary/70">{t("content.source")}:</span>
                {meta.source_url ? (
                  <a 
                    href={meta.source_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    {meta.source}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="font-semibold">{meta.source}</span>
                )}
              </span>
            )}
            {meta.updated_date && (
              <span className="text-xs text-muted-foreground">
                {language === 'so' ? 'La cusbooneysiiyey' : 'Last Updated'}: {format(new Date(meta.updated_date), 'MMMM d, yyyy')}
              </span>
            )}
          </div>
        )}

        {/* Tags */}
        {resource.tags && resource.tags.length > 0 && (
          <div className="mt-12 pt-6 border-t border-border">
            <div className="flex flex-wrap gap-2">
              <span className="text-sm text-muted-foreground mr-2">
                {language === "so" ? "Calaamadaha:" : "Tags:"}
              </span>
              {resource.tags.map((tag) => (
                <span key={tag} className="px-2 py-1 bg-muted rounded text-sm text-muted-foreground">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </article>

      {/* Share Dialog */}
      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-md p-0 gap-0 max-h-[90vh] flex flex-col">
          <DialogHeader className="px-5 pt-5 pb-3 shrink-0">
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0 text-left">
                <DialogTitle>{language === "so" ? "Wadaag agabkan" : "Share this resource"}</DialogTitle>
                <DialogDescription className="line-clamp-2">{shareTitle}</DialogDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0 rounded-full h-8 w-8"
                onClick={() => setShareOpen(false)}
                aria-label={language === "so" ? "Xidh" : "Close"}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>

          {/* Native share pinned near the top */}
          {canNativeShare && (
            <div className="px-5 pb-3 shrink-0">
              <Button onClick={handleNativeShare} className="w-full" size="lg">
                <Share2 className="h-4 w-4 mr-2" />
                {language === "so" ? "Wadaag adigoo isticmaalaya nidaamka" : "Share via device"}
              </Button>
            </div>
          )}

          <div className="overflow-y-auto px-5 pb-5">
            <div className="grid grid-cols-3 gap-2 sm:gap-3 py-2">
              {meta.file_url && (
                <a
                  href={meta.file_url}
                  download
                  onClick={() => setShareOpen(false)}
                  className="flex flex-col items-center justify-center gap-2 p-3 rounded-xl border border-border bg-card transition-all hover:bg-primary/10 hover:text-primary"
                >
                  <Download className="h-6 w-6" />
                  <span className="text-xs font-medium">{language === "so" ? "Soo Degso" : "Download"}</span>
                </a>
              )}
              {socialLinks.map(({ name, icon: Icon, url, color }) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border border-border bg-card transition-all ${color}`}
                >
                  <Icon className="h-6 w-6" />
                  <span className="text-xs font-medium">{name}</span>
                </a>
              ))}
            </div>

            <div className="flex items-center gap-2 mt-3">
              <Input value={shareUrl} readOnly className="text-sm min-w-0 flex-1" onFocus={(e) => e.target.select()} />
              <Button onClick={handleCopyLink} size="icon" variant={copied ? "default" : "outline"} className="shrink-0">
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
