import { useState } from "react";
import { motion } from "framer-motion";
import { Play, Calendar, Clock } from "lucide-react";
import { format } from "date-fns";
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
  columns?: 2 | 3 | 4;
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
  4: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
};

export function VideoGridSection({ title, content, settings }: Props) {
  const { language } = useLanguage();
  const videos = settings.videos || [];
  const cols = settings.columns || 3;
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const getTitle = (v: VideoItem) =>
    language === "so" && v.title_so ? v.title_so : v.title;

  if (videos.length === 0) {
    return (
      <section className="py-16 md:py-20">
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

        <div className={cn("grid grid-cols-1 gap-6", columnsClass[cols])}>
          {videos.map((video, i) => (
            <motion.article
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: (i % cols) * 0.05 }}
              className="group cursor-pointer"
              onClick={() => setOpenIdx(i)}
            >
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-muted shadow-md group-hover:shadow-2xl transition-all duration-300">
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
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-14 w-14 rounded-full bg-primary/90 backdrop-blur-sm flex items-center justify-center shadow-xl scale-90 group-hover:scale-100 transition-transform duration-300">
                    <Play className="h-6 w-6 text-primary-foreground fill-primary-foreground ml-0.5" />
                  </div>
                </div>
                {video.duration && (
                  <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-sm text-white text-xs font-medium flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {video.duration}
                  </div>
                )}
              </div>
              <div className="pt-3">
                <h3 className="font-semibold text-base md:text-lg leading-snug line-clamp-2 group-hover:text-primary transition-colors">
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
          ))}
        </div>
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
