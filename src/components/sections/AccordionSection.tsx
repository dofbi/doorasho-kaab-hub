import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useLanguage } from "@/contexts/LanguageContext";

interface AccordionItemData {
  question: string;
  question_so?: string;
  answer: string;
  answer_so?: string;
}

interface AccordionSectionSettings {
  items?: AccordionItemData[];
  allow_multiple?: boolean;
  background_color?: string;
}

interface AccordionSectionProps {
  title: string | null;
  content: string | null;
  settings: AccordionSectionSettings;
}

export function AccordionSection({ title, content, settings }: AccordionSectionProps) {
  const items = settings.items || [];
  const { language } = useLanguage();

  const getText = (item: AccordionItemData, field: 'question' | 'answer') => {
    if (language === 'so') {
      const soField = `${field}_so` as keyof AccordionItemData;
      return (item[soField] as string) || item[field];
    }
    return item[field];
  };

  if (items.length === 0) {
    return (
      <section className="py-16 md:py-24">
        <div className="max-w-3xl mx-auto px-4 text-center">
          {title && <h2 className="text-3xl font-bold mb-4">{title}</h2>}
          {content && <p className="text-muted-foreground mb-8">{content}</p>}
          <p className="text-muted-foreground">No FAQ items added yet.</p>
        </div>
      </section>
    );
  }

  return (
    <section 
      className="py-16 md:py-24"
      style={{ backgroundColor: settings.background_color }}
    >
      <div className="max-w-3xl mx-auto px-4">
        {title && <h2 className="text-3xl font-bold mb-4 text-center">{title}</h2>}
        {content && (
          <p className="text-muted-foreground text-center mb-8 max-w-2xl mx-auto">
            {content}
          </p>
        )}
        
        <Accordion 
          type={settings.allow_multiple ? "multiple" : "single"} 
          collapsible={!settings.allow_multiple}
          className="w-full"
        >
          {items.map((item, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger className="text-left">
                {getText(item, 'question')}
              </AccordionTrigger>
              <AccordionContent>
                {getText(item, 'answer')}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
