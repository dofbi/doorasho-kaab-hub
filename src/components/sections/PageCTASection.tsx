import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export interface PageCTASettings {
  background_color?: string;
  button_text?: string;
  button_text_so?: string;
  button_link?: string;
}

interface Props {
  title: string | null;
  content: string | null;
  settings: PageCTASettings;
  language: string;
}

export function PageCTASection({ title, content, settings, language }: Props) {
  const buttonText = language === 'so' ? (settings.button_text_so || settings.button_text) : settings.button_text;

  return (
    <section
      className="py-16 md:py-24 text-primary-foreground"
      style={{ backgroundColor: settings.background_color || 'hsl(var(--primary))' }}
    >
      <div className="container-app text-center">
        {title && <h2 className="text-3xl font-bold mb-4">{title}</h2>}
        {content && <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">{content}</p>}
        {buttonText && settings.button_link && (
          <Button size="lg" variant="secondary" asChild>
            <Link to={settings.button_link}>{buttonText}</Link>
          </Button>
        )}
      </div>
    </section>
  );
}
