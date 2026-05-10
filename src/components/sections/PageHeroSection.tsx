import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { applyColorOpacity } from "@/lib/colorOpacity";

export interface PageHeroSettings {
  background_image?: string;
  background_color?: string;
  cta_text?: string;
  cta_text_so?: string;
  cta_link?: string;
  hero_style?: 'gradient' | 'image' | 'color' | 'clean';
  gradient_from?: string;
  gradient_to?: string;
  gradient_direction?: 'r' | 'br' | 'b' | 'tr';
  gradient_from_position?: number;
  gradient_to_position?: number;
  gradient_from_opacity?: number;
  gradient_to_opacity?: number;
}

interface Props {
  title: string | null;
  content: string | null;
  settings: PageHeroSettings;
  language: string;
}

export function PageHeroSection({ title, content, settings, language }: Props) {
  const ctaText = language === 'so' ? (settings.cta_text_so || settings.cta_text) : settings.cta_text;
  const heroStyle = settings.hero_style ?? (settings.background_image ? 'image' : 'gradient');

  if (heroStyle === 'image') {
    const style: React.CSSProperties = {
      backgroundColor: settings.background_color || 'hsl(var(--primary))',
      backgroundImage: settings.background_image ? `url(${settings.background_image})` : undefined,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
    return (
      <section className="relative py-20 md:py-32 text-primary-foreground bg-primary" style={style}>
        <div className="absolute inset-0 bg-black/50" />
        <div className="container-app relative z-10 text-center">
          {title && <h1 className="text-4xl md:text-6xl font-bold mb-6">{title}</h1>}
          {content && <p className="text-xl md:text-2xl max-w-3xl mx-auto mb-8 opacity-90">{content}</p>}
          {ctaText && settings.cta_link && (
            <Button size="lg" variant="secondary" asChild>
              <Link to={settings.cta_link}>{ctaText}</Link>
            </Button>
          )}
        </div>
      </section>
    );
  }

  if (heroStyle === 'color') {
    return (
      <section
        className="py-20 md:py-32 text-primary-foreground"
        style={{ backgroundColor: settings.background_color || 'hsl(var(--primary))' }}
      >
        <div className="container-app text-center">
          {title && <h1 className="text-4xl md:text-6xl font-bold mb-6">{title}</h1>}
          {content && <p className="text-xl md:text-2xl max-w-3xl mx-auto mb-8 opacity-90">{content}</p>}
          {ctaText && settings.cta_link && (
            <Button size="lg" variant="secondary" asChild>
              <Link to={settings.cta_link}>{ctaText}</Link>
            </Button>
          )}
        </div>
      </section>
    );
  }

  if (heroStyle === 'clean') {
    return (
      <section className="py-8 md:py-12 border-b bg-background">
        <div className="container-app">
          {title && <h1 className="text-2xl md:text-3xl font-bold text-foreground">{title}</h1>}
          {content && <p className="text-muted-foreground mt-1">{content}</p>}
          {ctaText && settings.cta_link && (
            <Button className="mt-4" asChild>
              <Link to={settings.cta_link}>{ctaText}</Link>
            </Button>
          )}
        </div>
      </section>
    );
  }

  const dirMap: Record<string, string> = { r: 'to right', br: 'to bottom right', b: 'to bottom', tr: 'to top right' };
  const dir = dirMap[settings.gradient_direction ?? 'r'];
  const from = applyColorOpacity(settings.gradient_from || 'hsl(var(--primary))', settings.gradient_from_opacity ?? 100);
  const to = applyColorOpacity(settings.gradient_to || 'hsl(var(--primary) / 0.7)', settings.gradient_to_opacity ?? 100);
  const fromPos = settings.gradient_from_position ?? 0;
  const toPos = settings.gradient_to_position ?? 100;
  const gradientStyle: React.CSSProperties = {
    backgroundImage: `linear-gradient(${dir}, ${from} ${fromPos}%, ${to} ${toPos}%)`,
  };
  return (
    <section className="py-16 md:py-24 text-primary-foreground" style={gradientStyle}>
      <div className="container-app">
        {title && <h1 className="text-3xl md:text-5xl font-bold">{title}</h1>}
        {content && <p className="text-base md:text-lg mt-3 max-w-3xl opacity-90">{content}</p>}
        {ctaText && settings.cta_link && (
          <Button className="mt-6" variant="secondary" asChild>
            <Link to={settings.cta_link}>{ctaText}</Link>
          </Button>
        )}
      </div>
    </section>
  );
}
