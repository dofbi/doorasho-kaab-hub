import { useLanguage } from "@/contexts/LanguageContext";

interface Stat {
  value: string;
  value_so?: string;
  label: string;
  label_so?: string;
}

interface StatsSectionSettings {
  stats?: Stat[];
  background_color?: string;
}

interface StatsSectionProps {
  title: string | null;
  content: string | null;
  settings: StatsSectionSettings;
}

export function StatsSection({ title, content, settings }: StatsSectionProps) {
  const stats = settings.stats || [];
  const { language } = useLanguage();

  const getText = (item: Stat, field: 'value' | 'label') => {
    if (language === 'so') {
      const soField = `${field}_so` as keyof Stat;
      return (item[soField] as string) || item[field];
    }
    return item[field];
  };

  if (stats.length === 0) {
    return (
      <section className="py-16 md:py-24 bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-4 text-center">
          {title && <h2 className="text-3xl font-bold mb-4">{title}</h2>}
          {content && <p className="opacity-90 mb-8">{content}</p>}
          <p className="opacity-70">No stats added yet.</p>
        </div>
      </section>
    );
  }

  return (
    <section 
      className="py-16 md:py-24 bg-primary text-primary-foreground"
      style={{ backgroundColor: settings.background_color }}
    >
      <div className="max-w-7xl mx-auto px-4">
        {title && <h2 className="text-3xl font-bold mb-4 text-center">{title}</h2>}
        {content && (
          <p className="text-center mb-12 opacity-90 max-w-2xl mx-auto">
            {content}
          </p>
        )}
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-4xl md:text-5xl font-bold mb-2">{getText(stat, 'value')}</div>
              <div className="text-sm md:text-base opacity-80">{getText(stat, 'label')}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
