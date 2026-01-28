import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle } from "lucide-react";

interface ChecklistItem {
  text: string;
  text_so?: string;
  description?: string;
  description_so?: string;
  icon?: string;
  is_required?: boolean;
}

interface ChecklistSectionProps {
  title?: string | null;
  content?: string | null;
  settings: Record<string, unknown>;
}

export function ChecklistSection({ title, content, settings }: ChecklistSectionProps) {
  const { language } = useLanguage();
  
  const items = (settings.items as ChecklistItem[]) || [];
  const style = (settings.style as 'checkbox' | 'numbered' | 'bullets') || 'checkbox';
  const columns = (settings.columns as number) || 1;
  const showProgress = (settings.show_progress as boolean) || false;
  const allowInteraction = (settings.allow_interaction as boolean) !== false;

  const [checkedItems, setCheckedItems] = useState<Set<number>>(new Set());

  if (items.length === 0) {
    return null;
  }

  const getLocalizedText = (en?: string | null, so?: string | null) => {
    if (language === 'so' && so) return so;
    return en || '';
  };

  const handleToggle = (index: number) => {
    if (!allowInteraction) return;
    
    setCheckedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const progress = (checkedItems.size / items.length) * 100;
  const completedCount = checkedItems.size;

  const getGridCols = () => {
    return columns === 2 ? 'md:grid-cols-2' : 'grid-cols-1';
  };

  const renderItem = (item: ChecklistItem, index: number) => {
    const itemText = getLocalizedText(item.text, item.text_so);
    const itemDescription = getLocalizedText(item.description, item.description_so);
    const isChecked = checkedItems.has(index);

    if (style === 'numbered') {
      return (
        <div 
          key={index}
          className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
            isChecked ? 'bg-primary/10' : 'hover:bg-muted/50'
          } ${allowInteraction ? 'cursor-pointer' : ''}`}
          onClick={() => handleToggle(index)}
        >
          <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
            isChecked ? 'bg-primary text-primary-foreground' : 'bg-muted'
          }`}>
            {index + 1}
          </div>
          <div className="flex-1">
            <p className={`font-medium ${isChecked ? 'line-through text-muted-foreground' : ''}`}>
              {itemText}
            </p>
            {itemDescription && (
              <p className="text-sm text-muted-foreground mt-1">{itemDescription}</p>
            )}
          </div>
          {item.is_required && (
            <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0" />
          )}
        </div>
      );
    }

    if (style === 'bullets') {
      return (
        <div 
          key={index}
          className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
            isChecked ? 'bg-primary/10' : 'hover:bg-muted/50'
          } ${allowInteraction ? 'cursor-pointer' : ''}`}
          onClick={() => handleToggle(index)}
        >
          <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
            isChecked ? 'bg-primary' : 'bg-muted-foreground'
          }`} />
          <div className="flex-1">
            <p className={`font-medium ${isChecked ? 'line-through text-muted-foreground' : ''}`}>
              {itemText}
            </p>
            {itemDescription && (
              <p className="text-sm text-muted-foreground mt-1">{itemDescription}</p>
            )}
          </div>
          {item.is_required && (
            <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0" />
          )}
        </div>
      );
    }

    // Checkbox style (default)
    return (
      <div 
        key={index}
        className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
          isChecked ? 'bg-primary/10' : 'hover:bg-muted/50'
        } ${allowInteraction ? 'cursor-pointer' : ''}`}
        onClick={() => handleToggle(index)}
      >
        <Checkbox 
          checked={isChecked}
          disabled={!allowInteraction}
          className="mt-0.5"
          onClick={(e) => e.stopPropagation()}
          onCheckedChange={() => handleToggle(index)}
        />
        <div className="flex-1">
          <p className={`font-medium ${isChecked ? 'line-through text-muted-foreground' : ''}`}>
            {itemText}
          </p>
          {itemDescription && (
            <p className="text-sm text-muted-foreground mt-1">{itemDescription}</p>
          )}
        </div>
        {item.is_required && (
          <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0" />
        )}
      </div>
    );
  };

  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          {(title || content) && (
            <div className="text-center mb-6">
              {title && <h2 className="text-2xl md:text-3xl font-bold mb-2">{title}</h2>}
              {content && <p className="text-muted-foreground">{content}</p>}
            </div>
          )}

          {showProgress && allowInteraction && (
            <div className="mb-6">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-muted-foreground">
                  {language === 'so' ? 'Horumar' : 'Progress'}
                </span>
                <span className="font-medium">
                  {completedCount}/{items.length} {language === 'so' ? 'dhammaystay' : 'completed'}
                </span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          <div className={`grid gap-2 ${getGridCols()}`}>
            {items.map((item, index) => renderItem(item, index))}
          </div>
        </div>
      </div>
    </section>
  );
}
