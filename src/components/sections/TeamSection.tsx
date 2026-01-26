import { Card, CardContent } from "@/components/ui/card";
import { User } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface TeamMember {
  name: string;
  name_so?: string;
  role: string;
  role_so?: string;
  image?: string;
  bio?: string;
  bio_so?: string;
}

interface TeamSectionSettings {
  members?: TeamMember[];
  background_color?: string;
}

interface TeamSectionProps {
  title: string | null;
  content: string | null;
  settings: TeamSectionSettings;
}

export function TeamSection({ title, content, settings }: TeamSectionProps) {
  const members = settings.members || [];
  const { language } = useLanguage();

  const getText = (item: TeamMember, field: 'name' | 'role' | 'bio') => {
    if (language === 'so') {
      const soField = `${field}_so` as keyof TeamMember;
      return (item[soField] as string) || item[field];
    }
    return item[field];
  };

  if (members.length === 0) {
    return (
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          {title && <h2 className="text-3xl font-bold mb-4">{title}</h2>}
          {content && <p className="text-muted-foreground mb-8">{content}</p>}
          <p className="text-muted-foreground">No team members added yet.</p>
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
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {members.map((member, index) => (
            <Card key={index} className="overflow-hidden group">
              <div className="aspect-square relative bg-muted">
                {member.image ? (
                  <img
                    src={member.image}
                    alt={getText(member, 'name') || ''}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User className="h-24 w-24 text-muted-foreground/30" />
                  </div>
                )}
              </div>
              <CardContent className="p-4 text-center">
                <h3 className="font-semibold text-lg">{getText(member, 'name')}</h3>
                <p className="text-sm text-primary mb-2">{getText(member, 'role')}</p>
                {getText(member, 'bio') && (
                  <p className="text-sm text-muted-foreground line-clamp-3">{getText(member, 'bio')}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
