import { useLanguage } from "@/contexts/LanguageContext";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Upload, X } from "lucide-react";
import type { IncidentFormField } from "@/hooks/useIncidentForm";

interface DynamicFormFieldProps {
  field: IncidentFormField;
  value: unknown;
  onChange: (value: unknown) => void;
  error?: string;
}

export function DynamicFormField({
  field,
  value,
  onChange,
  error,
}: DynamicFormFieldProps) {
  const { language } = useLanguage();

  const label = language === "so" && field.label_so ? field.label_so : field.label;
  const placeholder =
    language === "so" && field.placeholder_so
      ? field.placeholder_so
      : field.placeholder || "";
  const helpText =
    language === "so" && field.settings?.helpText_so
      ? field.settings.helpText_so
      : field.settings?.helpText;

  const renderField = () => {
    switch (field.field_type) {
      case "text":
        return (
          <Input
            value={(value as string) || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={cn(error && "border-destructive")}
          />
        );

      case "textarea":
        return (
          <Textarea
            value={(value as string) || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={field.settings?.rows || 4}
            className={cn(error && "border-destructive")}
          />
        );

      case "select":
        return (
          <Select
            value={(value as string) || ""}
            onValueChange={onChange}
          >
            <SelectTrigger className={cn(error && "border-destructive")}>
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent className="bg-background z-50">
              {field.options?.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {language === "so" && option.label_so
                    ? option.label_so
                    : option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case "radio":
        return (
          <RadioGroup
            value={(value as string) || ""}
            onValueChange={onChange}
            className="space-y-2"
          >
            {field.options?.map((option) => (
              <div key={option.value} className="flex items-center space-x-2">
                <RadioGroupItem value={option.value} id={`${field.id}-${option.value}`} />
                <Label htmlFor={`${field.id}-${option.value}`} className="cursor-pointer">
                  {language === "so" && option.label_so
                    ? option.label_so
                    : option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        );

      case "checkbox":
        return (
          <div className="flex items-center space-x-2">
            <Checkbox
              id={field.id}
              checked={(value as boolean) || false}
              onCheckedChange={onChange}
            />
            <Label htmlFor={field.id} className="cursor-pointer text-sm">
              {label}
            </Label>
          </div>
        );

      case "date":
        return (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !value && "text-muted-foreground",
                  error && "border-destructive"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {value ? format(new Date(value as string), "PPP") : placeholder}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-background z-50" align="start">
              <Calendar
                mode="single"
                selected={value ? new Date(value as string) : undefined}
                onSelect={(date) => onChange(date?.toISOString())}
                initialFocus
                className="pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
        );

      case "time":
        return (
          <Input
            type="time"
            value={(value as string) || ""}
            onChange={(e) => onChange(e.target.value)}
            className={cn(error && "border-destructive")}
          />
        );

      case "file":
        const files = (value as File[]) || [];
        const accept = field.settings?.accept || "image/*,video/*";
        const multiple = field.settings?.multiple !== false;

        return (
          <div className="space-y-3">
            <label
              className={cn(
                "flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors",
                "hover:bg-muted/50",
                error ? "border-destructive" : "border-muted-foreground/25"
              )}
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">{placeholder || "Click to upload"}</p>
              </div>
              <input
                type="file"
                className="hidden"
                accept={accept}
                multiple={multiple}
                onChange={(e) => {
                  const newFiles = Array.from(e.target.files || []);
                  onChange([...files, ...newFiles]);
                }}
              />
            </label>

            {files.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {files.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 bg-muted px-3 py-1 rounded-lg text-sm"
                  >
                    <span className="truncate max-w-[150px]">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = files.filter((_, i) => i !== index);
                        onChange(updated);
                      }}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  // Checkbox renders its own label
  if (field.field_type === "checkbox") {
    return (
      <div className="space-y-2">
        {renderField()}
        {helpText && (
          <p className="text-sm text-muted-foreground">{helpText}</p>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
        {label}
      </Label>
      {renderField()}
      {helpText && (
        <p className="text-sm text-muted-foreground">{helpText}</p>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
