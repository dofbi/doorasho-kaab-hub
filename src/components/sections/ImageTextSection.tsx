import { Button } from "@/components/ui/button";
import { sanitizeHtml } from "@/lib/sanitize";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

interface ImageTextSectionSettings {
  image_url?: string;
  image_alt?: string;
  image_alt_so?: string;
  image_position?: 'left' | 'right';
  button_text?: string;
  button_text_so?: string;
  button_link?: string;
  background_color?: string;
}

interface ImageTextSectionProps {
  title: string | null;
  content: string | null;
  settings: ImageTextSectionSettings;
}

export function ImageTextSection({ title, content, settings }: ImageTextSectionProps) {
  const { language } = useLanguage();
  const imagePosition = settings.image_position || 'left';
  
  const imageAlt = language === 'so' 
    ? (settings.image_alt_so || settings.image_alt) 
    : settings.image_alt;
  
  const buttonText = language === 'so' 
    ? (settings.button_text_so || settings.button_text) 
    : settings.button_text;

  if (!settings.image_url && !title && !content) {
    return (
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-muted-foreground">No content added yet.</p>
        </div>
      </section>
    );
  }

  return (
    <section 
      className="py-16 md:py-24"
      style={{ backgroundColor: settings.background_color }}
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className={cn(
          "grid gap-8 md:gap-12 items-center",
          settings.image_url ? "md:grid-cols-2" : "max-w-3xl mx-auto"
        )}>
          {/* Image */}
          {settings.image_url && (
            <div className={cn(
              "overflow-hidden rounded-lg shadow-lg",
              imagePosition === 'right' && "md:order-2"
            )}>
              <img
                src={settings.image_url}
                alt={imageAlt || ''}
                className="w-full h-auto object-cover aspect-[4/3]"
              />
            </div>
          )}
          
          {/* Text Content */}
          <div className={cn(
            "space-y-6",
            imagePosition === 'right' && "md:order-1"
          )}>
            {title && (
              <h2 className="text-3xl md:text-4xl font-bold">{title}</h2>
            )}
            {content && (
              <div 
                className="prose prose-lg dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }}
              />
            )}
            {buttonText && settings.button_link && (
              <Button size="lg" asChild>
                <Link to={settings.button_link}>{buttonText}</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
