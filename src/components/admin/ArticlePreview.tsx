import { useMemo, useState } from "react";
import { MapPin, Calendar, Share2, Newspaper, ZoomIn } from "lucide-react";
import { sanitizeHtml } from "@/lib/sanitize";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { extractBodyImages } from "@/lib/extractBodyImages";
import { ImageLightbox } from "@/components/shared/ImageLightbox";

interface ArticlePreviewProps {
  title: string;
  excerpt?: string;
  body?: string;
  category?: string;
  region?: string;
  featured_image?: string;
  published_at?: string;
}

export function ArticlePreview({
  title,
  excerpt,
  body,
  category,
  region,
  featured_image,
  published_at,
}: ArticlePreviewProps) {
  const displayDate = published_at ? new Date(published_at) : new Date();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const { cleanedHtml, images: bodyImages } = useMemo(
    () => extractBodyImages(body ? sanitizeHtml(body) : ""),
    [body]
  );

  return (
    <div className="bg-background min-h-screen">
      {/* Simulated public header */}
      <div className="bg-primary text-primary-foreground py-3 px-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <span className="font-semibold">Preview Mode</span>
          <span className="text-sm text-primary-foreground/70">
            This is how your article will appear to visitors
          </span>
        </div>
      </div>

      {/* Article Content */}
      <article className="max-w-4xl mx-auto px-4 py-8">
        {/* Category & Meta */}
        <div className="flex items-center gap-3 text-sm mb-4">
          {category && (
            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary font-medium">
              {category}
            </span>
          )}
          {region && (
            <span className="flex items-center gap-1 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              {region}
            </span>
          )}
          <span className="flex items-center gap-1 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            {format(displayDate, "MMMM d, yyyy")}
          </span>
        </div>

        {/* Title */}
        <h1 className="text-3xl lg:text-4xl font-bold text-foreground leading-tight mb-4">
          {title || "Untitled Article"}
        </h1>

        {/* Excerpt */}
        {excerpt && (
          <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
            {excerpt}
          </p>
        )}

        {/* Share buttons */}
        <div className="flex items-center gap-2 mb-8 pb-6 border-b border-border">
          <span className="text-sm text-muted-foreground mr-2">Share:</span>
          <Button variant="outline" size="sm">
            <Share2 className="h-4 w-4 mr-1" />
            Share
          </Button>
        </div>

        {/* Featured Image */}
        {featured_image ? (
          <div className="mb-8 rounded-xl overflow-hidden">
            <img
              src={featured_image}
              alt={title}
              className="w-full h-auto max-h-[500px] object-cover"
            />
          </div>
        ) : (
          <div className="mb-8 rounded-xl overflow-hidden bg-gradient-to-br from-primary/10 to-secondary/10 aspect-video flex items-center justify-center">
            <Newspaper className="h-16 w-16 text-primary/30" />
          </div>
        )}

        {/* Article Body */}
        {body ? (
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
            dangerouslySetInnerHTML={{ __html: cleanedHtml }}
          />
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <Newspaper className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No content yet. Start writing in the editor.</p>
          </div>
        )}

        {bodyImages.length > 0 && (
          <div className="mt-10">
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
              {bodyImages.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setLightboxIdx(i)}
                  className="group relative aspect-square overflow-hidden rounded-lg bg-muted shadow-sm hover:shadow-md transition-all"
                >
                  <img
                    src={img.src}
                    alt={img.alt || ""}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <ZoomIn className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <ImageLightbox
          open={lightboxIdx !== null}
          onOpenChange={(o) => !o && setLightboxIdx(null)}
          images={bodyImages}
          index={lightboxIdx ?? 0}
          onIndexChange={setLightboxIdx}
        />


        {/* Tags placeholder */}
        <div className="mt-12 pt-6 border-t border-border">
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-muted-foreground">Tags:</span>
            <span className="px-2 py-1 bg-muted rounded text-sm text-muted-foreground">
              Example Tag
            </span>
          </div>
        </div>
      </article>
    </div>
  );
}
