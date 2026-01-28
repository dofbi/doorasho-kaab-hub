import { useLanguage } from "@/contexts/LanguageContext";

interface Logo {
  url: string;
  alt: string;
  alt_so?: string;
  link?: string;
}

interface LogoCarouselSectionSettings {
  logos?: Logo[];
  background_color?: string;
  grayscale?: boolean;
}

interface LogoCarouselSectionProps {
  title: string | null;
  content: string | null;
  settings: LogoCarouselSectionSettings;
}

export function LogoCarouselSection({ title, content, settings }: LogoCarouselSectionProps) {
  const logos = settings.logos || [];
  const { language } = useLanguage();

  const getAlt = (logo: Logo) => {
    if (language === 'so' && logo.alt_so) {
      return logo.alt_so;
    }
    return logo.alt;
  };

  if (logos.length === 0) {
    return (
      <section className="py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          {title && <h2 className="text-2xl font-bold mb-4">{title}</h2>}
          {content && <p className="text-muted-foreground mb-8">{content}</p>}
          <p className="text-muted-foreground">No logos added yet.</p>
        </div>
      </section>
    );
  }

  return (
    <section 
      className="py-12 md:py-16"
      style={{ backgroundColor: settings.background_color }}
    >
      <div className="max-w-7xl mx-auto px-4">
        {title && <h2 className="text-2xl font-bold mb-4 text-center">{title}</h2>}
        {content && (
          <p className="text-muted-foreground text-center mb-8 max-w-2xl mx-auto">
            {content}
          </p>
        )}
        
        <div className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
            {logos.map((logo, index) => {
              const img = (
                <img
                  src={logo.url}
                  alt={getAlt(logo)}
                  className={`h-12 md:h-16 w-auto object-contain transition-all duration-300 hover:scale-110 ${
                    settings.grayscale ? 'grayscale hover:grayscale-0' : ''
                  }`}
                />
              );

              return logo.link ? (
                <a 
                  key={index} 
                  href={logo.link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-center"
                >
                  {img}
                </a>
              ) : (
                <div key={index} className="flex items-center justify-center">
                  {img}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
