import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

interface VideoLightboxProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  videoUrl: string;
  title?: string;
}

function getEmbedUrl(url: string): { type: "iframe" | "video"; src: string } {
  if (!url) return { type: "video", src: "" };

  // YouTube
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/
  );
  if (ytMatch) {
    return { type: "iframe", src: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0` };
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return { type: "iframe", src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1` };
  }

  // Direct file
  if (/\.(mp4|webm|ogg|mov)(\?|$)/i.test(url)) {
    return { type: "video", src: url };
  }

  // Fallback: assume embeddable
  return { type: "iframe", src: url };
}

export function VideoLightbox({ open, onOpenChange, videoUrl, title }: VideoLightboxProps) {
  const embed = getEmbedUrl(videoUrl);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl w-[95vw] p-0 overflow-hidden border-0 bg-black">
        <VisuallyHidden>
          <DialogTitle>{title || "Video player"}</DialogTitle>
        </VisuallyHidden>
        <div className="aspect-video w-full bg-black">
          {open && embed.src && (
            embed.type === "iframe" ? (
              <iframe
                src={embed.src}
                className="w-full h-full"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                title={title || "Video"}
              />
            ) : (
              <video
                src={embed.src}
                controls
                autoPlay
                className="w-full h-full"
              />
            )
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
