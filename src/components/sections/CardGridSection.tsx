import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

interface CardItem {
  title: string;
  title_so?: string;
  description: string;
  description_so?: string;
  image?: string;
  link?: string;
  link_text?: string;
  link_text_so?: string;
}

interface CardGridSectionSettings {
  cards?: CardItem[];
  columns?: number;
  background_color?: string;
  card_style?: 'shadow' | 'border' | 'flat';
}

interface CardGridSectionProps {
  title: string | null;
  content: string | null;
  settings: CardGridSectionSettings;
}

export function CardGridSection({ title, content, settings }: CardGridSectionProps) {
  const cards = settings.cards || [];
  const columns = settings.columns || 3;
  const cardStyle = settings.card_style || 'shadow';
  const { language } = useLanguage();

  const getText = (item: CardItem, field: 'title' | 'description' | 'link_text') => {
    if (language === 'so') {
      const soField = `${field}_so` as keyof CardItem;
      return (item[soField] as string) || item[field];
    }
    return item[field];
  };

  if (cards.length === 0) {
    return (
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          {title && <h2 className="text-3xl font-bold mb-4">{title}</h2>}
          {content && <p className="text-muted-foreground mb-8">{content}</p>}
          <p className="text-muted-foreground">No cards added yet.</p>
        </div>
      </section>
    );
  }

  const gridCols = {
    2: "md:grid-cols-2",
    3: "md:grid-cols-2 lg:grid-cols-3",
    4: "md:grid-cols-2 lg:grid-cols-4",
  }[columns] || "md:grid-cols-3";

  const cardClasses = {
    shadow: "shadow-lg hover:shadow-xl transition-shadow",
    border: "border-2 hover:border-primary transition-colors",
    flat: "bg-muted/50",
  }[cardStyle];

  return (
    <section 
      className="py-16 md:py-24"
      style={{ backgroundColor: settings.background_color }}
    >
      <div className="max-w-7xl mx-auto px-4">
        {title && <h2 className="text-3xl font-bold mb-4 text-center">{title}</h2>}
        {content && (
          <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            {content}
          </p>
        )}
        
        <div className={cn("grid grid-cols-1 gap-6", gridCols)}>
          {cards.map((card, index) => (
            <Card key={index} className={cn("overflow-hidden", cardClasses)}>
              {card.image && (
                <div className="aspect-video overflow-hidden">
                  <img
                    src={card.image}
                    alt={getText(card, 'title') || ''}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-xl">{getText(card, 'title')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <CardDescription className="text-base">
                  {getText(card, 'description')}
                </CardDescription>
                {card.link && (
                  <Button variant="outline" size="sm" asChild>
                    <Link to={card.link}>
                      {getText(card, 'link_text') || (language === 'so' ? 'Akhri wax badan' : 'Learn More')}
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
