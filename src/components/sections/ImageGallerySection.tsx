import { useState } from "react";
import { motion } from "framer-motion";
import { ZoomIn } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ImageLightbox, type LightboxImage } from "@/components/shared/ImageLightbox";
import { cn } from "@/lib/utils";

interface GalleryImage {
  src: string;
  alt?: string;
  alt_so?: string;
  caption?: string;
  caption_so?: string;
}

interface Settings {
  images?: GalleryImage[];
  columns?: 2 | 3 | 4;
  layout?: "grid" | "masonry";
  background_color?: string;
}

interface Props {
  title: string | null;
  content: string | null;
  settings: Settings;
}

const columnsClass: Record<number, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
};

const masonryClass: Record<number, string> = {
  2: "sm:columns-2",
  3: "sm:columns-2 lg:columns-3",
  4: "sm:columns-2 md:columns-3 lg:columns-4",
};

export function ImageGallerySection({ title, content, settings }: Props) {
  const { language } = useLanguage();
  const images = settings.images || [];
  const cols = settings.columns || 3;
  const layout = settings.layout || "grid";
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const getAlt = (img: GalleryImage) =>
    language === "so" && img.alt_so ? img.alt_so : img.alt || "";
  const getCaption = (img: GalleryImage) =>
    language === "so" && img.caption_so ? img.caption_so : img.caption;

  const lightboxImages: LightboxImage[] = images.map((img) => ({
    src: img.src,
    alt: getAlt(img),
    caption: getCaption(img),
  }));

  if (images.length === 0) {
    return (
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          {title && <h2 className="text-3xl font-bold mb-4">{title}</h2>}
          <p className="text-muted-foreground">No images added yet.</p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="py-16 md:py-20"
      style={{ backgroundColor: settings.background_color }}
    >
      <div className="max-w-7xl mx-auto px-4">
        {(title || content) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-10 md:mb-14"
          >
            {title && (
              <h2 className="text-3xl md:text-4xl font-bold mb-3 tracking-tight">
                {title}
              </h2>
            )}
            {content && (
              <p className="text-muted-foreground max-w-2xl mx-auto">{content}</p>
            )}
          </motion.div>
        )}

        {layout === "masonry" ? (
          <div className={cn("columns-1 gap-4 [&>*]:mb-4", masonryClass[cols])}>
            {images.map((img, i) => (
              <motion.button
                key={i}
                type="button"
                onClick={() => setOpenIdx(i)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: (i % cols) * 0.05 }}
                className="group relative block w-full overflow-hidden rounded-2xl bg-muted shadow-md hover:shadow-2xl transition-all duration-300 break-inside-avoid"
              >
                <img
                  src={img.src}
                  alt={getAlt(img)}
                  loading="lazy"
                  className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300 flex items-center justify-center">
                  <ZoomIn className="h-10 w-10 text-white opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100 transition-all duration-300" />
                </div>
                {getCaption(img) && (
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <p className="text-white text-sm line-clamp-2">{getCaption(img)}</p>
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        ) : (
          <div className={cn("grid grid-cols-1 gap-4", columnsClass[cols])}>
            {images.map((img, i) => (
              <motion.button
                key={i}
                type="button"
                onClick={() => setOpenIdx(i)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.4, delay: (i % cols) * 0.05 }}
                className="group relative aspect-square overflow-hidden rounded-2xl bg-muted shadow-md hover:shadow-2xl transition-all duration-300"
              >
                <img
                  src={img.src}
                  alt={getAlt(img)}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300 flex items-center justify-center">
                  <ZoomIn className="h-10 w-10 text-white opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-100 transition-all duration-300" />
                </div>
                {getCaption(img) && (
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <p className="text-white text-sm line-clamp-2 text-left">
                      {getCaption(img)}
                    </p>
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        )}
      </div>

      <ImageLightbox
        open={openIdx !== null}
        onOpenChange={(o) => !o && setOpenIdx(null)}
        images={lightboxImages}
        index={openIdx ?? 0}
        onIndexChange={setOpenIdx}
      />
    </section>
  );
}
