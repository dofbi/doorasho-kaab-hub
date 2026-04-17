import { useState } from "react";
import { motion } from "framer-motion";
import { Play, Calendar, Clock } from "lucide-react";
import { format } from "date-fns";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useLanguage } from "@/contexts/LanguageContext";
import { VideoLightbox } from "@/components/shared/VideoLightbox";
import { cn } from "@/lib/utils";

interface VideoItem {
  title: string;
  title_so?: string;
  thumbnail?: string;
  video_url: string;
  date?: string;
  duration?: string;
}

interface Settings {
  videos?: VideoItem[];
  background_color?: string;
}

interface Props {
  title: string | null;
  content: string | null;
  settings: Settings;
}

export function FeaturedVideosSection({ title, content, settings }: Props) {
  const { language } = useLanguage();
  const videos = settings.videos || [];
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const getTitle = (v: VideoItem) =>
    language === "so" && v.title_so ? v.title_so : v.title;

  if (videos.length === 0) {
    return (
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 text-center">
          {title && <h2 className="text-3xl font-bold mb-4">{title}</h2>}
          <p className="text-muted-foreground">No videos added yet.</p>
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

        <Carousel opts={{ align: "start", loop: true }} className="w-full">
          <CarouselContent className="-ml-4">
            {videos.map((video, i) => (
              <CarouselItem
                key={i}
                className="pl-4 basis-[85%] sm:basis-1/2 lg:basis-1/3"
              >
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  className="group cursor-pointer"
                  onClick={() => setOpenIdx(i)}
                >
                  <div className="relative aspect-video rounded-2xl overflow-hidden bg-muted shadow-lg group-hover:shadow-2xl transition-all duration-300">
                    {video.thumbnail ? (
                      <img
                        src={video.thumbnail}
                        alt={getTitle(video)}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="h-16 w-16 rounded-full bg-primary/90 backdrop-blur-sm flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform duration-300">
                        <Play className="h-7 w-7 text-primary-foreground fill-primary-foreground ml-1" />
                      </div>
                    </div>
                    {video.duration && (
                      <div className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-sm text-white text-xs font-medium flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {video.duration}
                      </div>
                    )}
                  </div>
                  <div className="pt-4">
                    <h3 className="font-semibold text-lg leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                      {getTitle(video)}
                    </h3>
                    {video.date && (
                      <time
                        dateTime={video.date}
                        className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        {format(new Date(video.date), "MMM d, yyyy")}
                      </time>
                    )}
                  </div>
                </motion.article>
              </CarouselItem>
            ))}
          </CarouselContent>
          {videos.length > 1 && (
            <>
              <CarouselPrevious className="hidden md:flex -left-4" />
              <CarouselNext className="hidden md:flex -right-4" />
            </>
          )}
        </Carousel>
      </div>

      <VideoLightbox
        open={openIdx !== null}
        onOpenChange={(o) => !o && setOpenIdx(null)}
        videoUrl={openIdx !== null ? videos[openIdx].video_url : ""}
        title={openIdx !== null ? getTitle(videos[openIdx]) : undefined}
      />
    </section>
  );
}
