import { Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useLanguage } from "@/contexts/LanguageContext";

interface Testimonial {
  quote: string;
  quote_so?: string;
  author: string;
  author_so?: string;
  role?: string;
  role_so?: string;
  image?: string;
}

interface TestimonialsSectionSettings {
  testimonials?: Testimonial[];
  background_color?: string;
}

interface TestimonialsSectionProps {
  title: string | null;
  content: string | null;
  settings: TestimonialsSectionSettings;
}

export function TestimonialsSection({ title, settings }: TestimonialsSectionProps) {
  const testimonials = settings.testimonials || [];
  const { language } = useLanguage();

  const getText = (item: Testimonial, field: 'quote' | 'author' | 'role') => {
    if (language === 'so') {
      const soField = `${field}_so` as keyof Testimonial;
      return (item[soField] as string) || item[field];
    }
    return item[field];
  };

  if (testimonials.length === 0) {
    return (
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 text-center">
          {title && <h2 className="text-3xl font-bold mb-8">{title}</h2>}
          <p className="text-muted-foreground">No testimonials added yet.</p>
        </div>
      </section>
    );
  }

  return (
    <section 
      className="py-16 md:py-24 bg-muted/30"
      style={{ backgroundColor: settings.background_color }}
    >
      <div className="max-w-7xl mx-auto px-4">
        {title && <h2 className="text-3xl font-bold mb-12 text-center">{title}</h2>}
        
        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full max-w-5xl mx-auto"
        >
          <CarouselContent>
            {testimonials.map((testimonial, index) => (
              <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/2">
                <Card className="h-full">
                  <CardContent className="p-6 flex flex-col h-full">
                    <Quote className="h-8 w-8 text-primary/30 mb-4" />
                    <blockquote className="text-lg mb-6 flex-1">
                      "{getText(testimonial, 'quote')}"
                    </blockquote>
                    <div className="flex items-center gap-3">
                      {testimonial.image ? (
                        <img
                          src={testimonial.image}
                          alt={getText(testimonial, 'author') || ''}
                          className="h-12 w-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-lg font-semibold text-primary">
                            {(getText(testimonial, 'author') || '').charAt(0)}
                          </span>
                        </div>
                      )}
                      <div>
                        <p className="font-semibold">{getText(testimonial, 'author')}</p>
                        {getText(testimonial, 'role') && (
                          <p className="text-sm text-muted-foreground">{getText(testimonial, 'role')}</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
          {testimonials.length > 2 && (
            <>
              <CarouselPrevious className="hidden md:flex" />
              <CarouselNext className="hidden md:flex" />
            </>
          )}
        </Carousel>
      </div>
    </section>
  );
}
