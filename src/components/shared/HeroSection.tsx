import type { HeroSettings } from "@/hooks/useSiteSettings";

interface HeroSectionProps {
  hero?: HeroSettings;
  children: React.ReactNode;
  className?: string;
}

export function HeroSection({ hero, children, className = "py-12 lg:py-16" }: HeroSectionProps) {
  const hasBackgroundImage = !!hero?.background_image;

  return (
    <section className={`relative overflow-hidden text-primary-foreground ${!hasBackgroundImage ? 'gradient-hero' : ''} ${className}`}>
      {hasBackgroundImage ? (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${hero.background_image})` }}
          />
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: hero?.overlay_color || '#1a1a2e',
              opacity: hero?.overlay_opacity ?? 0.7,
            }}
          />
        </>
      ) : (
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-40" />
      )}
      <div className="container-app relative z-10">
        {children}
      </div>
    </section>
  );
}
