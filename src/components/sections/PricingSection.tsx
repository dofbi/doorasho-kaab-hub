import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

interface PricingTier {
  name: string;
  name_so?: string;
  price: string;
  price_so?: string;
  description: string;
  description_so?: string;
  features: string[];
  features_so?: string[];
  button_text: string;
  button_text_so?: string;
  button_link: string;
  is_featured?: boolean;
}

interface PricingSectionSettings {
  tiers?: PricingTier[];
  background_color?: string;
}

interface PricingSectionProps {
  title: string | null;
  content: string | null;
  settings: PricingSectionSettings;
}

export function PricingSection({ title, content, settings }: PricingSectionProps) {
  const tiers = settings.tiers || [];
  const { language } = useLanguage();

  const getText = (tier: PricingTier, field: 'name' | 'price' | 'description' | 'button_text') => {
    if (language === 'so') {
      const soField = `${field}_so` as keyof PricingTier;
      return (tier[soField] as string) || tier[field];
    }
    return tier[field];
  };

  const getFeatures = (tier: PricingTier) => {
    if (language === 'so' && tier.features_so && tier.features_so.length > 0) {
      return tier.features_so;
    }
    return tier.features || [];
  };

  if (tiers.length === 0) {
    return (
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          {title && <h2 className="text-3xl font-bold mb-4">{title}</h2>}
          {content && <p className="text-muted-foreground mb-8">{content}</p>}
          <p className="text-muted-foreground">No pricing tiers added yet.</p>
        </div>
      </section>
    );
  }

  const gridCols = {
    1: "max-w-md mx-auto",
    2: "md:grid-cols-2 max-w-4xl mx-auto",
    3: "md:grid-cols-3",
    4: "md:grid-cols-2 lg:grid-cols-4",
  }[Math.min(tiers.length, 4)] || "md:grid-cols-3";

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
          {tiers.map((tier, index) => (
            <Card 
              key={index} 
              className={cn(
                "relative flex flex-col",
                tier.is_featured && "border-primary shadow-lg scale-105"
              )}
            >
              {tier.is_featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-xs font-medium rounded-full">
                  {language === 'so' ? 'Ugu Caansan' : 'Most Popular'}
                </div>
              )}
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-xl">{getText(tier, 'name')}</CardTitle>
                <CardDescription>{getText(tier, 'description')}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="text-center mb-6">
                  <span className="text-4xl font-bold">{getText(tier, 'price')}</span>
                </div>
                <ul className="space-y-3">
                  {getFeatures(tier).map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full" 
                  variant={tier.is_featured ? "default" : "outline"}
                  asChild
                >
                  <Link to={tier.button_link || "#"}>
                    {getText(tier, 'button_text') || (language === 'so' ? 'Bilow' : 'Get Started')}
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
