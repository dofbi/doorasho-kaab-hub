import { Card, CardContent } from "@/components/ui/card";
import { icons, LucideIcon } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

interface Feature {
  title: string;
  title_so?: string;
  description: string;
  description_so?: string;
  icon?: string;
}

interface FeaturesSectionSettings {
  features?: Feature[];
  background_color?: string;
  columns?: number;
  layout?: 'grid' | 'list' | 'cards' | 'steps';
  icon_style?: 'circle' | 'square' | 'outline' | 'none';
  show_description?: boolean;
  card_style?: 'shadow' | 'border' | 'flat';
}

interface FeaturesSectionProps {
  title: string | null;
  content: string | null;
  settings: FeaturesSectionSettings;
}

function getIconComponent(iconName: string): LucideIcon {
  const IconComponent = icons[iconName as keyof typeof icons];
  return IconComponent || icons.Star;
}

export function FeaturesSection({ title, content, settings }: FeaturesSectionProps) {
  const features = settings.features || [];
  const columns = settings.columns || 3;
  const layout = settings.layout || 'grid';
  const iconStyle = settings.icon_style || 'circle';
  const showDescription = settings.show_description !== false;
  const cardStyle = settings.card_style || 'shadow';
  const { language } = useLanguage();

  const getText = (item: Feature, field: 'title' | 'description') => {
    if (language === 'so') {
      const soField = `${field}_so` as keyof Feature;
      return (item[soField] as string) || item[field];
    }
    return item[field];
  };

  if (features.length === 0) {
    return (
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          {title && <h2 className="text-3xl font-bold mb-4">{title}</h2>}
          {content && <p className="text-muted-foreground mb-8">{content}</p>}
          <p className="text-muted-foreground">No features added yet.</p>
        </div>
      </section>
    );
  }

  const gridCols = {
    2: "md:grid-cols-2",
    3: "md:grid-cols-3",
    4: "md:grid-cols-2 lg:grid-cols-4",
    6: "md:grid-cols-3 lg:grid-cols-6",
  }[columns] || "md:grid-cols-3";

  const iconContainerClasses = {
    circle: "p-3 rounded-full bg-primary/10 group-hover:bg-primary/20",
    square: "p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20",
    outline: "p-3 rounded-full border-2 border-primary/20 group-hover:border-primary/40",
    none: "",
  }[iconStyle];

  const cardClasses = {
    shadow: "shadow-md hover:shadow-lg",
    border: "border-2 hover:border-primary/50",
    flat: "bg-muted/50",
  }[cardStyle];

  const renderGridLayout = () => (
    <div className={cn("grid grid-cols-1 gap-6", gridCols)}>
      {features.map((feature, index) => {
        const IconComponent = getIconComponent(feature.icon || "Star");
        
        return (
          <Card key={index} className={cn("group transition-all", cardClasses)}>
            <CardContent className="p-6 text-center">
              {iconStyle !== 'none' && (
                <div className={cn("mb-4 inline-flex transition-colors", iconContainerClasses)}>
                  <IconComponent className="h-6 w-6 text-primary" />
                </div>
              )}
              <h3 className="font-semibold text-lg mb-2">{getText(feature, 'title')}</h3>
              {showDescription && (
                <p className="text-muted-foreground text-sm">{getText(feature, 'description')}</p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );

  const renderListLayout = () => (
    <div className="space-y-4 max-w-3xl mx-auto">
      {features.map((feature, index) => {
        const IconComponent = getIconComponent(feature.icon || "Star");
        
        return (
          <div key={index} className="flex items-start gap-4 p-4 rounded-lg hover:bg-muted/50 transition-colors">
            {iconStyle !== 'none' && (
              <div className={cn("shrink-0 transition-colors", iconContainerClasses)}>
                <IconComponent className="h-5 w-5 text-primary" />
              </div>
            )}
            <div>
              <h3 className="font-semibold text-lg">{getText(feature, 'title')}</h3>
              {showDescription && (
                <p className="text-muted-foreground text-sm mt-1">{getText(feature, 'description')}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderCardsLayout = () => (
    <div className={cn("grid grid-cols-1 gap-8", gridCols)}>
      {features.map((feature, index) => {
        const IconComponent = getIconComponent(feature.icon || "Star");
        
        return (
          <div key={index} className="group text-center">
            {iconStyle !== 'none' && (
              <div className={cn("mb-6 inline-flex transition-colors", iconContainerClasses, "p-4")}>
                <IconComponent className="h-8 w-8 text-primary" />
              </div>
            )}
            <h3 className="font-bold text-xl mb-3">{getText(feature, 'title')}</h3>
            {showDescription && (
              <p className="text-muted-foreground">{getText(feature, 'description')}</p>
            )}
          </div>
        );
      })}
    </div>
  );

  const renderStepsLayout = () => (
    <div className="flex flex-col md:flex-row gap-4 md:gap-0">
      {features.map((feature, index) => {
        const IconComponent = getIconComponent(feature.icon || "Star");
        
        return (
          <div key={index} className="flex-1 relative">
            {/* Connector line */}
            {index < features.length - 1 && (
              <div className="hidden md:block absolute top-8 left-1/2 w-full h-0.5 bg-border z-0" />
            )}
            
            <div className="relative z-10 flex flex-col items-center text-center px-4">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary text-primary-foreground mb-4 shadow-lg">
                <span className="text-xl font-bold">{index + 1}</span>
              </div>
              <h3 className="font-semibold text-lg mb-2">{getText(feature, 'title')}</h3>
              {showDescription && (
                <p className="text-muted-foreground text-sm">{getText(feature, 'description')}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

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
        
        {layout === 'list' && renderListLayout()}
        {layout === 'cards' && renderCardsLayout()}
        {layout === 'steps' && renderStepsLayout()}
        {(layout === 'grid' || !layout) && renderGridLayout()}
      </div>
    </section>
  );
}
