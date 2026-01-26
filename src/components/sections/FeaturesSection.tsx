import { Card, CardContent } from "@/components/ui/card";
import { icons, LucideIcon } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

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
  }[columns] || "md:grid-cols-3";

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
        
        <div className={`grid grid-cols-1 ${gridCols} gap-6`}>
          {features.map((feature, index) => {
            const IconComponent = getIconComponent(feature.icon || "Star");
            
            return (
              <Card key={index} className="group hover:shadow-lg transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="mb-4 inline-flex p-3 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
                    <IconComponent className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{getText(feature, 'title')}</h3>
                  <p className="text-muted-foreground text-sm">{getText(feature, 'description')}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
