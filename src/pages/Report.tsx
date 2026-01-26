import { useState } from "react";
import { 
  AlertTriangle, 
  MapPin, 
  Upload,
  Camera,
  CheckCircle2,
  Info,
  Phone,
  Mail,
  Loader2,
  X,
  Film,
  Navigation,
  MapPinned
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Layout } from "@/components/layout/Layout";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";
import { useLanguage } from "@/contexts/LanguageContext";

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

// Validation schema - we'll use translated messages in the component
const createReportSchema = (t: (key: string) => string) => z.object({
  incidentType: z.enum(incidentTypeValues, { 
    required_error: t('report.validation.incidentTypeRequired') 
  }),
  region: z.string().min(1, t('report.validation.regionRequired')),
  location: z.string()
    .min(3, t('report.validation.locationMin'))
    .max(500, t('report.validation.locationMax')),
  description: z.string()
    .min(10, t('report.validation.descriptionMin'))
    .max(5000, t('report.validation.descriptionMax')),
  date: z.string().optional(),
  time: z.string().optional(),
  contactName: z.string().max(100, t('report.validation.nameMax')).optional(),
  contactPhone: z.string().max(20, t('report.validation.phoneMax')).optional(),
  contactEmail: z.string()
    .email(t('report.validation.emailInvalid'))
    .max(255, t('report.validation.emailMax'))
    .optional()
    .or(z.literal("")),
  anonymous: z.boolean(),
});

type ReportFormData = z.infer<ReturnType<typeof createReportSchema>>;

function generateTrackingCode(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `DK-${timestamp.slice(-4)}-${random}`;
}

export default function Report() {
  const { toast } = useToast();
  const { t } = useLanguage();
  
  const [formData, setFormData] = useState({
    incidentType: "" as ReportFormData["incidentType"] | "",
    region: "",
    location: "",
    description: "",
    date: "",
    time: "",
    contactName: "",
    contactPhone: "",
    contactEmail: "",
    anonymous: false,
  });
  const [files, setFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [trackingCode, setTrackingCode] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isDragging, setIsDragging] = useState(false);
  
  // GPS coordinates state
  const [coordinates, setCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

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
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const clearLocation = () => {
    setCoordinates(null);
    setLocationError(null);
  };

  const validateForm = (): boolean => {
    try {
      const reportSchema = createReportSchema(t);
      reportSchema.parse({
        ...formData,
        incidentType: formData.incidentType || undefined,
        contactEmail: formData.contactEmail || undefined,
      });
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0] as string] = err.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast({
        title: t('report.toast.validationError'),
        description: t('report.toast.validationErrorDesc'),
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Generate tracking code
      const code = generateTrackingCode();
      
      // Upload evidence files to storage
      const uploadedFilePaths: string[] = [];
      
      if (files.length > 0) {
        for (const file of files) {
          const fileExt = file.name.split('.').pop();
          const fileName = `${code}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
          
          const { error: uploadError } = await supabase.storage
            .from('evidence')
            .upload(fileName, file);
          
          if (uploadError) {
            console.error('File upload error:', uploadError);
            toast({
              title: t('report.toast.fileUploadWarning'),
              description: t('report.toast.fileUploadWarningDesc').replace('{filename}', file.name),
              variant: "destructive",
            });
          } else {
            uploadedFilePaths.push(fileName);
          }
        }
      }
      
      // Create title from incident type
      const incidentTypeLabel = t(`report.types.${formData.incidentType}`);
      const title = `${incidentTypeLabel} - ${formData.location.substring(0, 50)}`;
      
      // Insert incident into database
      const { error } = await supabase
        .from("incidents")
        .insert({
          tracking_code: code,
          incident_type: formData.incidentType as ReportFormData["incidentType"],
          title: title,
          description: formData.description,
          location: formData.location,
          region: formData.region || null,
          incident_date: formData.date || null,
          incident_time: formData.time || null,
          reporter_name: formData.anonymous ? null : formData.contactName || null,
          reporter_phone: formData.anonymous ? null : formData.contactPhone || null,
          reporter_email: formData.anonymous ? null : formData.contactEmail || null,
          is_anonymous: formData.anonymous,
          status: "submitted",
          evidence_files: uploadedFilePaths.length > 0 ? uploadedFilePaths : null,
          latitude: coordinates?.latitude || null,
          longitude: coordinates?.longitude || null,
        });

      if (error) {
        throw error;
      }

      setTrackingCode(code);
      toast({
        title: t('report.toast.reportSubmitted'),
        description: t('report.toast.reportSubmittedDesc'),
      });
    } catch (error) {
      console.error("Error submitting report:", error);
      toast({
        title: t('report.toast.submissionFailed'),
        description: t('report.toast.submissionFailedDesc'),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      // Validate file size (10MB max per file)
      const validFiles = selectedFiles.filter(file => file.size <= 10 * 1024 * 1024);
      if (validFiles.length !== selectedFiles.length) {
        toast({
          title: t('report.toast.fileTooLarge'),
          description: t('report.toast.fileTooLargeDesc'),
          variant: "destructive",
        });
      }
      // Append to existing files instead of replacing
      setFiles(prev => [...prev, ...validFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const isImageFile = (file: File) => {
    return file.type.startsWith('image/');
  };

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

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set dragging to false if we're leaving the drop zone entirely
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    processFiles(droppedFiles);
  };

  const resetForm = () => {
    setTrackingCode(null);
    setFormData({
      incidentType: "",
      region: "",
      location: "",
      description: "",
      date: "",
      time: "",
      contactName: "",
      contactPhone: "",
      contactEmail: "",
      anonymous: false,
    });
    setFiles([]);
    setErrors({});
    setCoordinates(null);
    setLocationError(null);
  };

  if (trackingCode) {
    return (
      <Layout>
        <div className="container-app py-16 lg:py-24">
          <div className="max-w-lg mx-auto text-center">
            <div className="h-20 w-20 rounded-full bg-success/10 text-success flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground">{t('report.success.title')}</h1>
            <p className="mt-4 text-muted-foreground">
              {t('report.success.message')}
            </p>
            
            <div className="mt-8 p-6 rounded-xl bg-muted">
              <p className="text-sm text-muted-foreground mb-2">{t('report.success.trackingCode')}</p>
              <p className="text-2xl font-mono font-bold text-primary">{trackingCode}</p>
              <p className="text-xs text-muted-foreground mt-2">{t('report.success.saveCode')}</p>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={() => window.location.href = "/track"}>
                {t('report.success.trackCase')}
              </Button>
              <Button variant="outline" onClick={resetForm}>
                {t('report.success.submitAnother')}
              </Button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero text-primary-foreground py-12 lg:py-16">
        <div className="container-app">
          <h1 className="text-3xl lg:text-4xl font-bold">{t('report.title')}</h1>
          <p className="mt-2 text-primary-foreground/80 max-w-2xl">
            {t('report.subtitle')}
          </p>
        </div>
      </section>

      {/* Form */}
      <section className="container-app py-8 lg:py-12">
        <div className="max-w-2xl mx-auto">
          {/* Info Banner */}
          <div className="mb-8 p-4 rounded-xl bg-info/10 border border-info/20 flex gap-3">
            <Info className="h-5 w-5 text-info shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-foreground">{t('report.infoBanner.title')}</p>
              <p className="text-muted-foreground mt-1">
                {t('report.infoBanner.description')}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Incident Type */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t('report.form.incidentType')} <span className="text-destructive">{t('report.form.required')}</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {incidentTypeValues.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFormData({ ...formData, incidentType: type })}
                    className={`p-3 rounded-lg border text-sm font-medium transition-all ${
                      formData.incidentType === type
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card text-foreground hover:border-primary/50"
                    }`}
                  >
                    {t(`report.types.${type}`)}
                  </button>
                ))}
              </div>
              {errors.incidentType && (
                <p className="text-sm text-destructive mt-1">{errors.incidentType}</p>
              )}
            </div>

            {/* Region */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t('report.form.regionState')} <span className="text-destructive">{t('report.form.required')}</span>
              </label>
              <Select
                value={formData.region}
                onValueChange={(value) => setFormData({ ...formData, region: value })}
              >
                <SelectTrigger className="w-full bg-background">
                  <SelectValue placeholder={t('report.form.selectRegion')} />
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
                <p className="text-sm text-destructive mt-1">{errors.region}</p>
              )}
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t('report.form.specificLocation')} <span className="text-destructive">{t('report.form.required')}</span>
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder={t('report.form.locationPlaceholder')}
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="pl-10"
                />
              </div>
              {errors.location && (
                <p className="text-sm text-destructive mt-1">{errors.location}</p>
              )}
              
              {/* GPS Capture */}
              <div className="mt-3">
                {coordinates ? (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-success/10 border border-success/20">
                    <MapPinned className="h-4 w-4 text-success shrink-0" />
                    <div className="flex-1 text-sm">
                      <p className="font-medium text-success">{t('report.gps.locationCaptured')}</p>
                      <p className="text-muted-foreground text-xs">
                        {coordinates.latitude.toFixed(6)}, {coordinates.longitude.toFixed(6)}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={clearLocation}
                      className="h-8 w-8 p-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleGetLocation}
                      disabled={isGettingLocation}
                      className="gap-2"
                    >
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
                    {locationError && (
                      <p className="text-sm text-destructive">{locationError}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {t('report.gps.locationHint')}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">{t('report.form.date')}</label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">{t('report.form.time')}</label>
                <Input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t('report.form.description')} <span className="text-destructive">{t('report.form.required')}</span>
              </label>
              <Textarea
                placeholder={t('report.form.descriptionPlaceholder')}
                rows={5}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
              {errors.description && (
                <p className="text-sm text-destructive mt-1">{errors.description}</p>
              )}
            </div>

            {/* Media Upload */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                {t('report.form.evidence')}
              </label>
              <div 
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                  isDragging 
                    ? "border-primary bg-primary/5 scale-[1.02]" 
                    : "border-border hover:border-primary/50"
                }`}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="flex justify-center gap-4 mb-3">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center transition-colors ${
                      isDragging ? "bg-primary/20" : "bg-muted"
                    }`}>
                      <Upload className={`h-5 w-5 ${isDragging ? "text-primary" : "text-muted-foreground"}`} />
                    </div>
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center transition-colors ${
                      isDragging ? "bg-primary/20" : "bg-muted"
                    }`}>
                      <Camera className={`h-5 w-5 ${isDragging ? "text-primary" : "text-muted-foreground"}`} />
                    </div>
                  </div>
                  <p className={`text-sm font-medium transition-colors ${isDragging ? "text-primary" : "text-foreground"}`}>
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
                        <div 
                          key={index} 
                          className="relative group rounded-lg border border-border bg-muted/50 overflow-hidden"
                        >
                          {isImageFile(file) ? (
                            <img
                              src={URL.createObjectURL(file)}
                              alt={file.name}
                              className="w-full h-24 object-cover"
                            />
                          ) : (
                            <div className="w-full h-24 flex items-center justify-center bg-muted">
                              <Film className="h-8 w-8 text-muted-foreground" />
                            </div>
                          )}
                          <div className="p-2">
                            <p className="text-xs font-medium text-foreground truncate" title={file.name}>
                              {file.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatFileSize(file.size)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="absolute top-1 right-1 h-6 w-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label={`Remove ${file.name}`}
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

            {/* Contact Info */}
            <div className="border-t border-border pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-foreground">{t('report.form.contactInfo')}</h3>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={formData.anonymous}
                    onChange={(e) => setFormData({ ...formData, anonymous: e.target.checked })}
                    className="rounded border-border"
                  />
                  {t('report.form.submitAnonymously')}
                </label>
              </div>
              
              {!formData.anonymous && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">{t('report.form.name')}</label>
                    <Input
                      type="text"
                      placeholder={t('report.form.namePlaceholder')}
                      value={formData.contactName}
                      onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                      maxLength={100}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">{t('report.form.phone')}</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="tel"
                          placeholder="+252..."
                          value={formData.contactPhone}
                          onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                          className="pl-10"
                          maxLength={20}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">{t('report.form.email')}</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="email"
                          placeholder="your@email.com"
                          value={formData.contactEmail}
                          onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                          className="pl-10"
                          maxLength={255}
                        />
                      </div>
                      {errors.contactEmail && (
                        <p className="text-sm text-destructive mt-1">{errors.contactEmail}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Submit */}
            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  {t('report.form.submitting')}
                </>
              ) : (
                <>
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  {t('report.form.submitReport')}
                </>
              )}
            </Button>
          </form>
        </div>
      </section>
    </Layout>
  );
}
