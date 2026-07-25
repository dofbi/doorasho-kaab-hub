import { useState } from "react";
import { ZoomIn } from "lucide-react";
import { ImageLightbox, type LightboxImage } from "@/components/shared/ImageLightbox";

export interface GalleryImage {
  src: string;
  alt?: string;
  caption?: string;
}

interface GalleryGridProps {
  images: GalleryImage[];
  className?: string;
}

export function GalleryGrid({ images, className }: GalleryGridProps) {
  const [idx, setIdx] = useState<number | null>(null);
  if (!images || images.length === 0) return null;

  const lightboxImages: LightboxImage[] = images.map((i) => ({
    src: i.src,
    alt: i.alt,
    caption: i.caption,
  }));

  return (
    <div className={className ?? "my-8 not-prose"}>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
        {images.map((img, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIdx(i)}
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
      <ImageLightbox
        open={idx !== null}
        onOpenChange={(o) => !o && setIdx(null)}
        images={lightboxImages}
        index={idx ?? 0}
        onIndexChange={setIdx}
      />
    </div>
  );
}
