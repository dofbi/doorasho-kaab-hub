import { useState } from "react";
import { 
  MapPin, 
  Upload, 
  Camera, 
  X, 
  Film, 
  Navigation, 
  MapPinned,
  Loader2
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
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import type { IncidentFormField } from "@/hooks/useIncidentForm";

const incidentTypeValues = [
  "voter_intimidation",
  "ballot_tampering",
  "polling_station_issues",
  "registration_problems",
  "campaign_violations",
  "accessibility_issues",
  "other",
] as const;

const regionValues = [
  "banadir",
  "hirshabelle",
  "galmudug",
  "south_west",
  "jubaland",
  "puntland",
  "somaliland",
  "other",
] as const;

// Administrative regions mapped by federal state
const regionsByFederalState: Record<string, readonly string[]> = {
  banadir: ["banadir"],
  hirshabelle: ["hiraan", "middle_shabelle"],
  galmudug: ["mudug_south", "galgaduud"],
  south_west: ["bay", "bakool", "lower_shabelle"],
  jubaland: ["gedo", "middle_jubba", "lower_jubba"],
  puntland: ["nugaal", "bari", "mudug_north", "karkar", "sool_puntland", "sanaag_puntland"],
  somaliland: ["awdal", "maroodi_jeex", "togdheer", "sanaag", "sool", "sahil"],
  other: ["other"],
} as const;

// Districts mapped by administrative region - real Somali administrative divisions
const districtsByAdminRegion: Record<string, readonly string[]> = {
  // Banadir (Mogadishu districts)
  banadir: ["abdiaziz", "bondhere", "daynile", "dharkenley", "hamar_jajab", "hamar_weyne", "hodan", "hawle_wadag", "huriwa", "karan", "shibis", "shangani", "waberi", "wadajir", "wardhigley", "yaqshid", "kaxda"],
  // Hirshabelle regions
  hiraan: ["beledweyne", "buloburde", "jalalaqsi", "mataban"],
  middle_shabelle: ["jowhar", "balad", "adale", "adan_yabal", "mahaday", "cadale"],
  // Galmudug regions
  mudug_south: ["galkayo_south", "hobyo", "harardhere"],
  galgaduud: ["dhusamareb", "abudwaq", "adado", "el_buur", "el_dher"],
  // South West regions
  bay: ["baidoa", "buur_hakaba", "qansahdhere", "dinsoor"],
  bakool: ["hudur", "wajid", "el_barde", "tiyeglow", "rabdhure"],
  lower_shabelle: ["marka", "afgooye", "qoryooley", "baraawe", "wanlaweyn"],
  // Jubaland regions
  gedo: ["garbaharey", "bardhere", "luuq", "dolow", "belet_hawo", "el_waq"],
  middle_jubba: ["buale", "jilib", "sakow"],
  lower_jubba: ["kismayo", "afmadow", "jamame", "badhadhe"],
  // Puntland regions
  nugaal: ["garowe", "burtinle", "eyl", "dangorayo"],
  bari: ["bosaso", "qardho", "iskushuban", "bandarbayla", "calula"],
  mudug_north: ["galkayo_north", "galdogob", "jariban"],
  karkar: ["goldogob"],
  sool_puntland: ["las_anod_puntland", "taleh"],
  sanaag_puntland: ["badhan", "dhahar"],
  // Somaliland regions
  awdal: ["borama", "zeila", "lughaya", "baki"],
  maroodi_jeex: ["hargeisa", "gabiley", "wajaale"],
  togdheer: ["burao", "oodweyne", "sheikh"],
  sanaag: ["erigavo", "el_afweyn", "ceelayo"],
  sool: ["las_anod", "ainabo", "taleh_somaliland"],
  sahil: ["berbera"],
  // Fallback
  other: ["other"],
} as const;

const priorityValues = [
  { value: "low", labelKey: "low" },
  { value: "medium", labelKey: "medium" },
  { value: "high", labelKey: "high" },
  { value: "critical", labelKey: "critical" },
] as const;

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

  const label = language === "so" && field.label_so ? field.label_so : field.label;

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

  const placeholder = language === "so" && field.placeholder_so ? field.placeholder_so : field.placeholder;

  switch (field.system_field_key) {
    case "incident_type":
      return (
        <div className="space-y-2">
          <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
            {label}
          </Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {incidentTypeValues.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFormData({ ...formData, incidentType: type })}
                className={cn(
                  "p-3 rounded-lg border text-sm font-medium transition-all",
                  formData.incidentType === type
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-foreground hover:border-primary/50"
                )}
              >
                {t(`report.types.${type}`)}
              </button>
            ))}
          </div>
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
              <SelectValue placeholder={t('report.form.selectPriority')} />
            </SelectTrigger>
            <SelectContent className="bg-background z-50">
              {priorityValues.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {t(`report.priority.${p.labelKey}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
          {errors.city && (
            <p className="text-sm text-destructive">{errors.city}</p>
          )}
        </div>
      );

    case "region":
      return (
        <div className="space-y-2">
          <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
            {label}
          </Label>
          <Select
            value={(formData.region as string) || ""}
            onValueChange={(value) => setFormData({ ...formData, region: value, adminRegion: "", district: "" })}
          >
            <SelectTrigger className="w-full bg-background">
              <SelectValue placeholder={t('report.form.selectFederalState')} />
            </SelectTrigger>
            <SelectContent className="bg-background z-50">
              {regionValues.map((region) => (
                <SelectItem key={region} value={region}>
                  {t(`report.regions.${region}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.region && (
            <p className="text-sm text-destructive">{errors.region}</p>
          )}
        </div>
      );

    case "admin_region":
      const selectedFederalState = formData.region as string;
      const availableAdminRegions = selectedFederalState 
        ? regionsByFederalState[selectedFederalState] || regionsByFederalState.other 
        : [];
      
      return (
        <div className="space-y-2">
          <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
            {label}
          </Label>
          {!selectedFederalState ? (
            <p className="text-sm text-muted-foreground">
              {t('report.form.selectFederalStateFirst')}
            </p>
          ) : (
            <Select
              value={(formData.adminRegion as string) || ""}
              onValueChange={(value) => setFormData({ ...formData, adminRegion: value, district: "" })}
            >
              <SelectTrigger className="w-full bg-background">
                <SelectValue placeholder={t('report.form.selectAdminRegion')} />
              </SelectTrigger>
              <SelectContent className="bg-background z-50">
                {availableAdminRegions.map((region) => (
                  <SelectItem key={region} value={region}>
                    {t(`report.adminRegions.${region}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {errors.adminRegion && (
            <p className="text-sm text-destructive">{errors.adminRegion}</p>
          )}
        </div>
      );

    case "district":
      const selectedAdminRegion = formData.adminRegion as string;
      const availableDistricts = selectedAdminRegion 
        ? districtsByAdminRegion[selectedAdminRegion] || districtsByAdminRegion.other 
        : [];
      
      return (
        <div className="space-y-2">
          <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
            {label}
          </Label>
          {!selectedAdminRegion ? (
            <p className="text-sm text-muted-foreground">
              {t('report.form.selectAdminRegionFirst')}
            </p>
          ) : (
            <Select
              value={(formData.district as string) || ""}
              onValueChange={(value) => setFormData({ ...formData, district: value })}
            >
              <SelectTrigger className="w-full bg-background">
                <SelectValue placeholder={placeholder || t('report.form.selectDistrict')} />
              </SelectTrigger>
              <SelectContent className="bg-background z-50">
                {availableDistricts.map((district) => (
                  <SelectItem key={district} value={district}>
                    {t(`report.districts.${district}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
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
              placeholder={t('report.form.locationPlaceholder')}
              value={(formData.location as string) || ""}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="pl-10"
            />
          </div>
          {errors.location && (
            <p className="text-sm text-destructive">{errors.location}</p>
          )}
        </div>
      );

    case "gps_coordinates":
      return (
        <div className="space-y-2">
          <Label>{label}</Label>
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
        </div>
      );

    case "description":
      return (
        <div className="space-y-2">
          <Label className={cn(field.is_required && "after:content-['*'] after:ml-0.5 after:text-destructive")}>
            {label}
          </Label>
          <Textarea
            placeholder={t('report.form.descriptionPlaceholder')}
            rows={5}
            value={(formData.description as string) || ""}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          {errors.description && (
            <p className="text-sm text-destructive">{errors.description}</p>
          )}
        </div>
      );

    case "evidence_files":
      return (
        <div className="space-y-2">
          <Label>{label}</Label>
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
        </div>
      );

    case "reporter_name":
      if (formData.anonymous) return null;
      return (
        <div className="space-y-2">
          <Label>{label}</Label>
          <Input
            type="text"
            placeholder={t('report.form.namePlaceholder')}
            value={(formData.contactName as string) || ""}
            onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
            maxLength={100}
          />
        </div>
      );

    case "reporter_phone":
      if (formData.anonymous) return null;
      return (
        <div className="space-y-2">
          <Label>{label}</Label>
          <Input
            type="tel"
            placeholder="+252..."
            value={(formData.contactPhone as string) || ""}
            onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
            maxLength={20}
          />
        </div>
      );

    case "reporter_email":
      if (formData.anonymous) return null;
      return (
        <div className="space-y-2">
          <Label>{label}</Label>
          <Input
            type="email"
            placeholder="your@email.com"
            value={(formData.contactEmail as string) || ""}
            onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
            maxLength={255}
          />
          {errors.contactEmail && (
            <p className="text-sm text-destructive">{errors.contactEmail}</p>
          )}
        </div>
      );

    default:
      return null;
  }
}
