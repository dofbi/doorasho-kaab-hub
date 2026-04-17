import type { HeroSettings } from "@/hooks/useSiteSettings";

interface HeroSectionProps {
  hero?: HeroSettings;
  children: React.ReactNode;
  className?: string;
}

export function HeroSection({ hero, children, className }: HeroSectionProps) {
  const hasBackgroundImage = !!hero?.background_image;

  if (hasBackgroundImage) {
    return (
      <section className={`relative overflow-hidden text-primary-foreground ${className ?? "py-12 lg:py-16"}`}>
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
        <div className="container-app relative z-10">
          {children}
        </div>
      </section>
    );
  }

  return (
    <section className={`border-b bg-background ${className ?? "py-8 md:py-12"}`}>
      <div className="container-app text-foreground [&_h1]:!text-foreground [&_h2]:!text-foreground [&_p]:!text-muted-foreground [&_.text-primary-foreground]:!text-foreground [&_[class*='text-primary-foreground/']]:!text-muted-foreground">
        {children}
      </div>
    </section>
  );
}
