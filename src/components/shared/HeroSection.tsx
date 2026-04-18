import { useEffect } from "react";
import type { HeroSettings } from "@/hooks/useSiteSettings";

interface HeroSectionProps {
  hero?: HeroSettings;
  children: React.ReactNode;
  className?: string;
}

// Transform Supabase Storage URLs to use the image transformation API
// (serves resized + WebP, dramatically reducing payload).
// Non-Supabase URLs are returned unchanged.
function optimizeHeroUrl(url: string | undefined, width = 1920): string | undefined {
  if (!url) return url;
  try {
    if (!url.includes("/storage/v1/object/public/")) return url;
    const transformed = url.replace(
      "/storage/v1/object/public/",
      "/storage/v1/render/image/public/"
    );
    const sep = transformed.includes("?") ? "&" : "?";
    return `${transformed}${sep}width=${width}&quality=75&format=origin`;
  } catch {
    return url;
  }
}

// Convert hex color to rgba with given alpha
function hexToRgba(hex: string, alpha: number): string {
  const cleaned = hex.replace("#", "");
  const full = cleaned.length === 3
    ? cleaned.split("").map((c) => c + c).join("")
    : cleaned;
  const r = parseInt(full.substring(0, 2), 16);
  const g = parseInt(full.substring(2, 4), 16);
  const b = parseInt(full.substring(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return `rgba(26,26,46,${alpha})`;
  return `rgba(${r},${g},${b},${alpha})`;
}

export function HeroSection({ hero, children, className = "py-12 lg:py-16" }: HeroSectionProps) {
  const hasBackgroundImage = !!hero?.background_image;
  const optimizedBg = optimizeHeroUrl(hero?.background_image);
  const baseColor = hero?.overlay_color || "#1a1a2e";
  const opacityMultiplier = hero?.overlay_opacity ?? 0.7;

  // Preload hero background so the browser discovers it early (improves LCP).
  // If the inline script in index.html already injected a preload for the same URL
  // (homepage fast-path), skip to avoid duplicate requests.
  useEffect(() => {
    if (!optimizedBg) return;
    if (typeof window !== "undefined" && (window as any).__heroPreloadedUrl === optimizedBg) {
      return;
    }
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.href = optimizedBg;
    link.setAttribute("fetchpriority", "high");
    (link as any).fetchPriority = "high";
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, [optimizedBg]);

  // Directional overlay: lighter at top, darker at bottom for text legibility
  const directionalOverlay = `linear-gradient(180deg, ${hexToRgba(baseColor, 0.45 * opacityMultiplier)} 0%, ${hexToRgba(baseColor, 0.8 * opacityMultiplier)} 50%, ${hexToRgba(baseColor, 1.0 * opacityMultiplier)} 100%)`;

  // Soft vignette for focus
  const vignette = `radial-gradient(ellipse at center, transparent 0%, transparent 50%, rgba(0,0,0,0.35) 100%)`;

  return (
    <section className={`relative overflow-hidden text-white ${!hasBackgroundImage ? 'gradient-hero' : ''} ${className}`}>
      {hasBackgroundImage ? (
        <>
          {/* Background image */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${optimizedBg})` }}
          />
          {/* Directional gradient overlay */}
          <div
            className="absolute inset-0"
            style={{ background: directionalOverlay }}
          />
          {/* Vignette layer */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: vignette }}
          />
        </>
      ) : (
        <>
          {/* Soft radial highlight (top-left) for depth */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse 80% 60% at 15% 0%, rgba(255,255,255,0.10), transparent 60%)",
            }}
          />
          {/* Subtle grid texture */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          {/* Vignette for focus */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 0%, transparent 55%, rgba(0,0,0,0.35) 100%)",
            }}
          />
          {/* Bottom fade into page background */}
          <div
            className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, transparent 0%, hsl(var(--background) / 0.4) 100%)",
            }}
          />
        </>
      )}
      <div className="container-app relative z-10" style={{ textShadow: "0 2px 12px rgba(0,0,0,0.45)" }}>
        {children}
      </div>
    </section>
  );
}
