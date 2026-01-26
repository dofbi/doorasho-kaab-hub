import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

interface StepProgressProps {
  currentStep: number;
  totalSteps: number;
  stepLabels?: string[];
}

export function StepProgress({ currentStep, totalSteps, stepLabels }: StepProgressProps) {
  const { t } = useLanguage();

  return (
    <div className="mb-8">
      {/* Progress bar */}
      <div className="relative">
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
          />
        </div>
        
        {/* Step indicators */}
        <div className="flex justify-between mt-2">
          {Array.from({ length: totalSteps }).map((_, index) => (
            <div key={index} className="flex flex-col items-center">
              <div
                className={cn(
                  "h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors",
                  index < currentStep
                    ? "bg-primary text-primary-foreground"
                    : index === currentStep
                    ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {index < currentStep ? (
                  <Check className="h-4 w-4" />
                ) : (
                  index + 1
                )}
              </div>
              {stepLabels && stepLabels[index] && (
                <span className={cn(
                  "text-xs mt-1 text-center max-w-[80px] truncate",
                  index === currentStep ? "text-primary font-medium" : "text-muted-foreground"
                )}>
                  {stepLabels[index]}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
      
      <p className="text-sm text-muted-foreground text-center mt-4">
        {t('report.step')} {currentStep + 1} {t('report.of')} {totalSteps}
      </p>
    </div>
  );
}
