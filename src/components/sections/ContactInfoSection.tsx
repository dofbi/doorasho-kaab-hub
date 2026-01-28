import { Mail, Phone, MapPin, Clock, Globe } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent } from "@/components/ui/card";

interface ContactInfoSectionSettings {
  email?: string;
  phone?: string;
  address?: string;
  address_so?: string;
  hours?: string;
  hours_so?: string;
  website?: string;
  map_embed_url?: string;
  background_color?: string;
  layout?: 'side-by-side' | 'stacked';
}

interface ContactInfoSectionProps {
  title: string | null;
  content: string | null;
  settings: ContactInfoSectionSettings;
}

export function ContactInfoSection({ title, content, settings }: ContactInfoSectionProps) {
  const { language } = useLanguage();

  const address = language === 'so' ? (settings.address_so || settings.address) : settings.address;
  const hours = language === 'so' ? (settings.hours_so || settings.hours) : settings.hours;

  const contactItems = [
    { icon: Mail, label: language === 'so' ? 'Iimayl' : 'Email', value: settings.email, href: settings.email ? `mailto:${settings.email}` : undefined },
    { icon: Phone, label: language === 'so' ? 'Taleefan' : 'Phone', value: settings.phone, href: settings.phone ? `tel:${settings.phone}` : undefined },
    { icon: MapPin, label: language === 'so' ? 'Cinwaan' : 'Address', value: address },
    { icon: Clock, label: language === 'so' ? 'Saacadaha Shaqada' : 'Hours', value: hours },
    { icon: Globe, label: language === 'so' ? 'Shabakad' : 'Website', value: settings.website, href: settings.website },
  ].filter(item => item.value);

  const hasMap = Boolean(settings.map_embed_url);
  const layout = settings.layout || 'side-by-side';

  if (contactItems.length === 0 && !hasMap) {
    return (
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          {title && <h2 className="text-3xl font-bold mb-4">{title}</h2>}
          {content && <p className="text-muted-foreground mb-8">{content}</p>}
          <p className="text-muted-foreground">No contact information added yet.</p>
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
        
        <div className={`grid gap-8 ${
          layout === 'side-by-side' && hasMap 
            ? 'lg:grid-cols-2' 
            : 'max-w-3xl mx-auto'
        }`}>
          {/* Contact Info */}
          <Card>
            <CardContent className="p-6 md:p-8">
              <div className="space-y-6">
                {contactItems.map((item, index) => {
                  const Icon = item.icon;
                  const content = (
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 p-2 rounded-full bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">{item.label}</p>
                        <p className="font-medium">{item.value}</p>
                      </div>
                    </div>
                  );

                  return item.href ? (
                    <a 
                      key={index} 
                      href={item.href}
                      target={item.icon === Globe ? "_blank" : undefined}
                      rel={item.icon === Globe ? "noopener noreferrer" : undefined}
                      className="block hover:bg-muted/50 rounded-lg p-2 -m-2 transition-colors"
                    >
                      {content}
                    </a>
                  ) : (
                    <div key={index}>{content}</div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Map */}
          {hasMap && (
            <div className="aspect-video lg:aspect-auto lg:min-h-[300px] rounded-lg overflow-hidden shadow-lg">
              <iframe
                src={settings.map_embed_url}
                className="w-full h-full border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
