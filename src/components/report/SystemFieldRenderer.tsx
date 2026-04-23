import { useMemo, useState } from "react";
import { 
  MapPin, 
  Upload, 
  Camera, 
  X, 
  Film, 
  Navigation, 
  MapPinned,
  Loader2,
  Check,
  ChevronsUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import type { FormFieldOption, IncidentFormField } from "@/hooks/useIncidentForm";

const incidentTypeValues = [
  "voter_intimidation",
  "ballot_tampering",
  "polling_station_issues",
  "registration_problems",
  "campaign_violations",
  "accessibility_issues",
  "other",
] as const;

const federalStateRegionValues = [
  "banadir",
  "hirshabelle",
  "galmudug",
  "south_west",
  "jubaland",
  "puntland",
  "somaliland",
  "other",
] as const;

const regionValues = [
  "Awdal",
  "Bakool",
  "Banaadir",
  "Bari",
  "Bay",
  "Galguduud",
  "Gedo",
  "Hiiraan",
  "Jubbada Dhexe",
  "Jubbada Hoose",
  "Mudug",
  "Nugaal",
  "Sanaag",
  "Shabeellaha Dhexe",
  "Shabeellaha Hoose",
  "Sool",
  "Togdheer",
  "Woqooyi Galbeed",
  "Saaxil",
  "Selal",
  "Haylaan",
  "Karkaar",
  "Raascaseyr",
  "Cayn",
  "Maroodijeex",
] as const;

const priorityValues = [
  { value: "low", labelKey: "low" },
  { value: "medium", labelKey: "medium" },
  { value: "high", labelKey: "high" },
  { value: "critical", labelKey: "critical" },
] as const;

const incidentTypeOptions: FormFieldOption[] = incidentTypeValues.map((value) => ({ value, label: value, label_so: value }));
const federalStateRegionOptions: FormFieldOption[] = federalStateRegionValues.map((value) => ({ value, label: value, label_so: value }));
const regionOptions: FormFieldOption[] = regionValues.map((value) => ({ value, label: value, label_so: value }));
const priorityOptions: FormFieldOption[] = priorityValues.map(({ value, labelKey }) => ({ value, label: labelKey, label_so: labelKey }));

interface SystemFieldRendererProps {
  field: IncidentFormField;
  formData: Record<string, unknown>;
  setFormData: (data: Record<string, unknown>) => void;
  files: File[];
  setFiles: React.Dispatch<React.SetStateAction<File[]>>;
  coordinates: { latitude: number; longitude: number } | null;
  setCoordinates: React.Dispatch<React.SetStateAction<{ latitude: number; longitude: number } | null>>;
  errors: Record<string, string>;
}

export function SystemFieldRenderer({
  field,
  formData,
  setFormData,
  files,
  setFiles,
  coordinates,
  setCoordinates,
  errors,
}: SystemFieldRendererProps) {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [openSearchField, setOpenSearchField] = useState<string | null>(null);

  const label = language === "so" && field.label_so ? field.label_so : field.label;
  const placeholder = language === "so" && field.placeholder_so ? field.placeholder_so : field.placeholder;
  const helpText = language === "so" && field.settings?.helpText_so ? field.settings.helpText_so : field.settings?.helpText;

  const getOptionLabel = (option: FormFieldOption) =>
    language === "so" && option.label_so ? option.label_so : option.label;

  const resolveOptions = (fallbackOptions: FormFieldOption[]) =>
    field.options && field.options.length > 0 ? field.options : fallbackOptions;

  const regionFieldOptions = useMemo(() => resolveOptions(regionOptions), [field.options]);

  const selectedRegionLabel = useMemo(() => {
    const selectedValue = (formData.region as string) || "";
    return regionFieldOptions.find((option) => option.value === selectedValue);
  }, [formData.region, regionFieldOptions]);

  const renderSelectItems = (
    options: FormFieldOption[],
    fallbackLabel?: (option: FormFieldOption) => string,
  ) =>
    options.map((option) => (
      <SelectItem key={option.value} value={option.value}>
        {fallbackLabel ? fallbackLabel(option) : getOptionLabel(option)}
      </SelectItem>
    ));

  const renderSearchableSelect = ({
    fieldKey,
    value,
    options,
    fallbackPlaceholder,
    error,
  }: {
    fieldKey: string;
    value: string;
    options: FormFieldOption[];
    fallbackPlaceholder: string;
    error?: string;
  }) => {
    const selectedOption = options.find((option) => option.value === value);
    const isOpen = openSearchField === fieldKey;
    const searchPlaceholder = language === "so" ? "Raadi doorashada..." : "Search options...";

    return (
      <div className="space-y-2">
        <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
          {label}
        </Label>
        <Popover open={isOpen} onOpenChange={(nextOpen) => setOpenSearchField(nextOpen ? fieldKey : null)}>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              role="combobox"
              aria-expanded={isOpen}
              className={cn(
                "w-full justify-between bg-background font-normal",
                !value && "text-muted-foreground",
              )}
            >
              <span className="truncate">
                {selectedOption ? getOptionLabel(selectedOption) : (placeholder || fallbackPlaceholder)}
              </span>
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
            <Command>
              <CommandInput placeholder={searchPlaceholder} />
              <CommandList>
                <CommandEmpty>
                  {language === "so" ? "Natiijo lama helin." : "No option found."}
                </CommandEmpty>
                <CommandGroup>
                  {options.map((option) => {
                    const optionLabel = getOptionLabel(option);

                    return (
                      <CommandItem
                        key={option.value}
                        value={`${option.value} ${optionLabel}`}
                        onSelect={() => {
                          setFormData({ ...formData, [fieldKey]: option.value });
                          setOpenSearchField(null);
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            option.value === value ? "opacity-100" : "opacity-0",
                          )}
                        />
                        <span>{optionLabel}</span>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    );
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError(t('report.gps.notSupported'));
      return;
    }

    setIsGettingLocation(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setIsGettingLocation(false);
        toast({
          title: t('report.toast.locationCaptured'),
          description: t('report.toast.locationCapturedDesc'),
        });
      },
      (error) => {
        setIsGettingLocation(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError(t('report.gps.permissionDenied'));
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError(t('report.gps.unavailable'));
            break;
          case error.TIMEOUT:
            setLocationError(t('report.gps.timeout'));
            break;
          default:
            setLocationError(t('report.gps.error'));
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const clearLocation = () => {
    setCoordinates(null);
    setLocationError(null);
  };

  const isImageFile = (file: File) => file.type.startsWith('image/');
  
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const processFiles = (fileList: File[]) => {
    const validFiles = fileList.filter(file => {
      const isValidType = file.type.startsWith('image/') || file.type.startsWith('video/');
      const isValidSize = file.size <= 10 * 1024 * 1024;
      return isValidType && isValidSize;
    });

    if (validFiles.length !== fileList.length) {
      const invalidCount = fileList.length - validFiles.length;
      toast({
        title: t('report.toast.filesSkipped'),
        description: `${invalidCount} ${t('report.toast.filesSkippedDesc')}`,
        variant: "destructive",
      });
    }

    if (validFiles.length > 0) {
      setFiles(prev => [...prev, ...validFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    processFiles(droppedFiles);
  };

  switch (field.system_field_key) {
    case "incident_type":
      return (
        <div className="space-y-2">
          <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
            {label}
          </Label>
          <Select
            value={(formData.incidentType as string) || ""}
            onValueChange={(value) => setFormData({ ...formData, incidentType: value })}
          >
            <SelectTrigger className="w-full bg-background">
              <SelectValue placeholder={placeholder || t('report.form.selectType')} />
            </SelectTrigger>
            <SelectContent className="bg-background z-50">
              {renderSelectItems(resolveOptions(incidentTypeOptions), (option) => {
                if (field.options && field.options.length > 0) return getOptionLabel(option);
                return t(`report.types.${option.value}`);
              })}
            </SelectContent>
          </Select>
          {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
          {errors.incidentType && (
            <p className="text-sm text-destructive">{errors.incidentType}</p>
          )}
        </div>
      );

    case "priority":
      return (
        <div className="space-y-2">
          <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
            {label}
          </Label>
          <Select
            value={(formData.priority as string) || ""}
            onValueChange={(value) => setFormData({ ...formData, priority: value })}
          >
            <SelectTrigger className="w-full bg-background">
              <SelectValue placeholder={placeholder || t('report.form.selectPriority')} />
            </SelectTrigger>
            <SelectContent className="bg-background z-50">
              {renderSelectItems(resolveOptions(priorityOptions), (option) => {
                if (field.options && field.options.length > 0) return getOptionLabel(option);
                return t(`report.priority.${option.label}`);
              })}
            </SelectContent>
          </Select>
          {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
          {errors.priority && (
            <p className="text-sm text-destructive">{errors.priority}</p>
          )}
        </div>
      );

    case "city":
      return (
        <div className="space-y-2">
          <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
            {label}
          </Label>
          <Input
            type="text"
            placeholder={placeholder || t('report.form.cityPlaceholder')}
            value={(formData.city as string) || ""}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            maxLength={100}
          />
          {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
          {errors.city && (
            <p className="text-sm text-destructive">{errors.city}</p>
          )}
        </div>
      );

    case "federal_state_region":
      return (
        <div className="space-y-2">
          <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
            {label}
          </Label>
          <Select
            value={(formData.federal_state_region as string) || ""}
            onValueChange={(value) => setFormData({ ...formData, federal_state_region: value })}
          >
            <SelectTrigger className="w-full bg-background">
              <SelectValue placeholder={placeholder || t('report.form.selectRegion')} />
            </SelectTrigger>
            <SelectContent className="bg-background z-50">
              {renderSelectItems(resolveOptions(federalStateRegionOptions), (option) => {
                if (field.options && field.options.length > 0) return getOptionLabel(option);
                return t(`report.regions.${option.value}`);
              })}
            </SelectContent>
          </Select>
          {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
          {errors.federal_state_region && (
            <p className="text-sm text-destructive">{errors.federal_state_region}</p>
          )}
        </div>
      );

    case "region":
      return (
        <div className="space-y-2">
          <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
            {label}
          </Label>
          <Popover open={isRegionOpen} onOpenChange={setIsRegionOpen}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                role="combobox"
                aria-expanded={isRegionOpen}
                className={cn(
                  "w-full justify-between bg-background font-normal",
                  !(formData.region as string) && "text-muted-foreground",
                )}
              >
                <span className="truncate">
                  {selectedRegionLabel
                    ? getOptionLabel(selectedRegionLabel)
                    : (placeholder || t('report.form.regionPlaceholder'))}
                </span>
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
              <Command>
                <CommandInput placeholder={placeholder || t('report.form.regionPlaceholder')} />
                <CommandList>
                  <CommandEmpty>
                    {language === "so" ? "Natiijo lama helin." : "No region found."}
                  </CommandEmpty>
                  <CommandGroup>
                    {regionFieldOptions.map((option) => {
                      const optionLabel = getOptionLabel(option);

                      return (
                        <CommandItem
                          key={option.value}
                          value={`${option.value} ${optionLabel}`}
                          onSelect={() => {
                            setFormData({ ...formData, region: option.value });
                            setIsRegionOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              option.value === formData.region ? "opacity-100" : "opacity-0",
                            )}
                          />
                          <span>{optionLabel}</span>
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
          {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
          {errors.region && (
            <p className="text-sm text-destructive">{errors.region}</p>
          )}
        </div>
      );

    case "district":
      return (
        <div className="space-y-2">
          <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
            {label}
          </Label>
          <Select
            value={(formData.district as string) || ""}
            onValueChange={(value) => setFormData({ ...formData, district: value })}
          >
            <SelectTrigger className="w-full bg-background">
              <SelectValue placeholder={placeholder || t('report.form.regionPlaceholder')} />
            </SelectTrigger>
            <SelectContent className="bg-background z-50">
              {renderSelectItems(resolveOptions(regionOptions))}
            </SelectContent>
          </Select>
          {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
          {errors.district && (
            <p className="text-sm text-destructive">{errors.district}</p>
          )}
        </div>
      );

    case "location":
      return (
        <div className="space-y-2">
          <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
            {label}
          </Label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder={placeholder || t('report.form.locationPlaceholder')}
              value={(formData.location as string) || ""}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="pl-10"
            />
          </div>
          {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
          {errors.location && (
            <p className="text-sm text-destructive">{errors.location}</p>
          )}
        </div>
      );

    case "gps_coordinates":
      return (
        <div className="space-y-2">
          <Label>{label}</Label>
          {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
          {coordinates ? (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-success/10 border border-success/20">
              <MapPinned className="h-4 w-4 text-success shrink-0" />
              <div className="flex-1 text-sm">
                <p className="font-medium text-success">{t('report.gps.locationCaptured')}</p>
                <p className="text-muted-foreground text-xs">
                  {coordinates.latitude.toFixed(6)}, {coordinates.longitude.toFixed(6)}
                </p>
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={clearLocation} className="h-8 w-8 p-0">
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              <Button type="button" variant="outline" size="sm" onClick={handleGetLocation} disabled={isGettingLocation} className="gap-2">
                {isGettingLocation ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t('report.gps.gettingLocation')}
                  </>
                ) : (
                  <>
                    <Navigation className="h-4 w-4" />
                    {t('report.gps.useCurrentLocation')}
                  </>
                )}
              </Button>
              {locationError && <p className="text-sm text-destructive">{locationError}</p>}
              <p className="text-xs text-muted-foreground">{t('report.gps.locationHint')}</p>
            </div>
          )}
        </div>
      );

    case "incident_date":
      return (
        <div className="space-y-2">
          <Label>{label}</Label>
          <Input
            type="date"
            value={(formData.date as string) || ""}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            max={new Date().toISOString().split('T')[0]}
          />
          {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
        </div>
      );

    case "incident_time":
      return (
        <div className="space-y-2">
          <Label>{label}</Label>
          <Input
            type="time"
            value={(formData.time as string) || ""}
            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
          />
          {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
        </div>
      );

    case "description":
      return (
        <div className="space-y-2">
          <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
            {label}
          </Label>
          <Textarea
            placeholder={placeholder || t('report.form.descriptionPlaceholder')}
            rows={5}
            value={(formData.description as string) || ""}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
          {errors.description && (
            <p className="text-sm text-destructive">{errors.description}</p>
          )}
        </div>
      );

    case "evidence_files":
      return (
        <div className="space-y-2">
          <Label>{label}</Label>
          {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
          <div 
            className={cn(
              "border-2 border-dashed rounded-xl p-6 text-center transition-all",
              isDragging ? "border-primary bg-primary/5 scale-[1.02]" : "border-border hover:border-primary/50"
            )}
            onDragEnter={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={(e) => { e.preventDefault(); if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragging(false); }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={(e) => e.target.files && processFiles(Array.from(e.target.files))}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <div className="flex justify-center gap-4 mb-3">
                <div className={cn("h-10 w-10 rounded-full flex items-center justify-center transition-colors", isDragging ? "bg-primary/20" : "bg-muted")}>
                  <Upload className={cn("h-5 w-5", isDragging ? "text-primary" : "text-muted-foreground")} />
                </div>
                <div className={cn("h-10 w-10 rounded-full flex items-center justify-center transition-colors", isDragging ? "bg-primary/20" : "bg-muted")}>
                  <Camera className={cn("h-5 w-5", isDragging ? "text-primary" : "text-muted-foreground")} />
                </div>
              </div>
              <p className={cn("text-sm font-medium transition-colors", isDragging ? "text-primary" : "text-foreground")}>
                {isDragging ? t('report.form.dropHere') : t('report.form.dragDrop')}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{t('report.form.fileLimit')}</p>
            </label>
            {files.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium text-foreground text-left mb-3">
                  {files.length} {t('report.form.filesSelected')}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {files.map((file, index) => (
                    <div key={index} className="relative group rounded-lg border border-border bg-muted/50 overflow-hidden">
                      {isImageFile(file) ? (
                        <img src={URL.createObjectURL(file)} alt={file.name} className="w-full h-24 object-cover" />
                      ) : (
                        <div className="w-full h-24 flex items-center justify-center bg-muted">
                          <Film className="h-8 w-8 text-muted-foreground" />
                        </div>
                      )}
                      <div className="p-2">
                        <p className="text-xs font-medium text-foreground truncate" title={file.name}>{file.name}</p>
                        <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="absolute top-1 right-1 h-6 w-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      );

    case "is_anonymous":
      return (
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="anonymous"
            checked={(formData.anonymous as boolean) || false}
            onChange={(e) => setFormData({ ...formData, anonymous: e.target.checked })}
            className="rounded border-border"
          />
          <Label htmlFor="anonymous" className="cursor-pointer">{label}</Label>
          {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
        </div>
      );

    case "reporter_name":
      if (formData.anonymous) return null;
      return (
        <div className="space-y-2">
          <Label>{label}</Label>
          <Input
            type="text"
            placeholder={placeholder || t('report.form.namePlaceholder')}
            value={(formData.contactName as string) || ""}
            onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
            maxLength={100}
          />
          {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
        </div>
      );

    case "reporter_phone":
      if (formData.anonymous) return null;
      return (
        <div className="space-y-2">
          <Label>{label}</Label>
          <Input
            type="tel"
            placeholder={placeholder || "+252..."}
            value={(formData.contactPhone as string) || ""}
            onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
            maxLength={20}
          />
          {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
        </div>
      );

    case "reporter_email":
      if (formData.anonymous) return null;
      return (
        <div className="space-y-2">
          <Label>{label}</Label>
          <Input
            type="email"
            placeholder={placeholder || "your@email.com"}
            value={(formData.contactEmail as string) || ""}
            onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
            maxLength={255}
          />
          {helpText && <p className="text-sm text-muted-foreground">{helpText}</p>}
          {errors.contactEmail && (
            <p className="text-sm text-destructive">{errors.contactEmail}</p>
          )}
        </div>
      );

    default:
      return null;
  }
}
