import { icons, LucideIcon } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface TimelineEvent {
  date: string;
  date_so?: string;
  title: string;
  title_so?: string;
  description: string;
  description_so?: string;
  icon?: string;
}

interface TimelineSectionSettings {
  events?: TimelineEvent[];
  layout?: 'vertical' | 'horizontal';
  background_color?: string;
}

interface TimelineSectionProps {
  title: string | null;
  content: string | null;
  settings: TimelineSectionSettings;
}

function getIconComponent(iconName: string): LucideIcon {
  const IconComponent = icons[iconName as keyof typeof icons];
  return IconComponent || icons.Circle;
}

export function TimelineSection({ title, content, settings }: TimelineSectionProps) {
  const events = settings.events || [];
  const layout = settings.layout || 'vertical';
  const { language } = useLanguage();

  const getText = (item: TimelineEvent, field: 'date' | 'title' | 'description') => {
    if (language === 'so') {
      const soField = `${field}_so` as keyof TimelineEvent;
      return (item[soField] as string) || item[field];
    }
    return item[field];
  };

  if (events.length === 0) {
    return (
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          {title && <h2 className="text-3xl font-bold mb-4">{title}</h2>}
          {content && <p className="text-muted-foreground mb-8">{content}</p>}
          <p className="text-muted-foreground">No timeline events added yet.</p>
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
        {title && <h2 className="text-3xl font-bold mb-4 text-center">{title}</h2>}
        {content && (
          <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
            {content}
          </p>
        )}
        
        {layout === 'horizontal' ? (
          <div className="overflow-x-auto pb-4">
            <div className="flex gap-8 min-w-max px-4">
              {events.map((event, index) => {
                const IconComponent = getIconComponent(event.icon || "Circle");
                return (
                  <div key={index} className="flex flex-col items-center w-64">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground mb-4">
                      <IconComponent className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-medium text-primary mb-2">{getText(event, 'date')}</p>
                    <h3 className="font-semibold text-lg mb-2 text-center">{getText(event, 'title')}</h3>
                    <p className="text-muted-foreground text-sm text-center">{getText(event, 'description')}</p>
                    {index < events.length - 1 && (
                      <div className="absolute top-6 left-full w-8 h-0.5 bg-border" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="relative max-w-3xl mx-auto">
            {/* Vertical line */}
            <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-0.5 bg-border -translate-x-1/2" />
            
            {events.map((event, index) => {
              const IconComponent = getIconComponent(event.icon || "Circle");
              const isLeft = index % 2 === 0;
              
              return (
                <div 
                  key={index} 
                  className={`relative flex items-start gap-6 mb-8 ${
                    isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
                  }`}
                >
                  {/* Timeline dot */}
                  <div className="absolute left-6 md:left-1/2 -translate-x-1/2 z-10">
                    <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-lg">
                      <IconComponent className="h-5 w-5" />
                    </div>
                  </div>
                  
                  {/* Content */}
                  <div className={`ml-20 md:ml-0 md:w-[calc(50%-3rem)] ${
                    isLeft ? 'md:pr-8 md:text-right' : 'md:pl-8 md:text-left'
                  }`}>
                    <p className="text-sm font-medium text-primary mb-1">{getText(event, 'date')}</p>
                    <h3 className="font-semibold text-xl mb-2">{getText(event, 'title')}</h3>
                    <p className="text-muted-foreground">{getText(event, 'description')}</p>
                  </div>
                  
                  {/* Spacer for alternating layout */}
                  <div className="hidden md:block md:w-[calc(50%-3rem)]" />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
