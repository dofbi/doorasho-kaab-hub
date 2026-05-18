import { useState, useMemo } from "react";
import { AlertTriangle, CheckCircle2, Info, Loader2, ChevronLeft, ChevronRight, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { useActiveFormFields, useSaveFormResponses } from "@/hooks/useIncidentForm";
import { DynamicFormField } from "@/components/report/DynamicFormField";
import { SystemFieldRenderer } from "@/components/report/SystemFieldRenderer";
import { StepProgress } from "@/components/report/StepProgress";
import { Skeleton } from "@/components/ui/skeleton";
import { useReportPageSettings } from "@/hooks/useSiteSettings";
import { useSystemPageSections, SYSTEM_PAGE_SLUGS } from "@/hooks/useSystemPageSections";
import { SectionRenderer } from "@/components/sections";
import { HeroSection } from "@/components/shared/HeroSection";
import type { IncidentFormField } from "@/hooks/useIncidentForm";
import type { Database } from "@/integrations/supabase/types";

type IncidentType = Database["public"]["Enums"]["incident_type"];

function generateTrackingCode(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `DK-${timestamp.slice(-4)}-${random}`;
}

export default function Report() {
  const { toast } = useToast();
  const { t, language } = useLanguage();
  const { data: formFields, isLoading: isLoadingFields } = useActiveFormFields();
  const saveFormResponses = useSaveFormResponses();
  const { data: pageSettings } = useReportPageSettings();
  const { data: additionalSections = [] } = useSystemPageSections(SYSTEM_PAGE_SLUGS.report);

  // Get localized text helper
  const getText = (en: string | undefined, so: string | undefined) => {
    return language === "so" && so ? so : en || "";
  };

  const hero = pageSettings?.hero;
  const infoBanner = pageSettings?.info_banner;

  // Form state
  const [formData, setFormData] = useState<Record<string, unknown>>({
    incidentType: "",
    priority: "",
    city: "",
    federal_state_region: "",
    region: "",
    district: "",
    location: "",
    description: "",
    date: "",
    time: "",
    contactName: "",
    contactPhone: "",
    contactEmail: "",
    anonymous: false,
  });
  const [customFieldValues, setCustomFieldValues] = useState<Record<string, unknown>>({});
  const [files, setFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [trackingCode, setTrackingCode] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [coordinates, setCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [copied, setCopied] = useState(false);

  // Group fields into steps based on page_break fields
  const formSteps = useMemo(() => {
    if (!formFields) return [];
    
    const steps: IncidentFormField[][] = [];
    let currentStepFields: IncidentFormField[] = [];

    formFields.forEach((field) => {
      if (field.field_type === "page_break") {
        if (currentStepFields.length > 0) {
          steps.push(currentStepFields);
          currentStepFields = [];
        }
      } else {
        currentStepFields.push(field);
      }
    });

    if (currentStepFields.length > 0) {
      steps.push(currentStepFields);
    }

    return steps;
  }, [formFields]);

  // Get step labels from page_break fields
  const stepLabels = useMemo(() => {
    if (!formFields) return [];
    
    const labels: string[] = [];
    let stepIndex = 0;
    
    formFields.forEach((field, index) => {
      if (field.field_type === "page_break") {
        const label = language === "so" && field.label_so ? field.label_so : field.label;
        labels[stepIndex + 1] = label;
        stepIndex++;
      } else if (index === 0 || formFields[index - 1]?.field_type !== "page_break") {
        if (!labels[stepIndex]) {
          labels[stepIndex] = t('report.stepDefault');
        }
      }
    });

    for (let i = 0; i < formSteps.length; i++) {
      if (!labels[i]) {
        labels[i] = `${t('report.step')} ${i + 1}`;
      }
    }

    return labels;
  }, [formFields, formSteps.length, language, t]);

  const totalSteps = formSteps.length;
  const currentFields = formSteps[currentStep] || [];

  const validateCurrentStep = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Map system_field_key -> formData key
    const systemKeyToFormKey: Record<string, string> = {
      incident_type: "incidentType",
      priority: "priority",
      city: "city",
      federal_state_region: "federal_state_region",
      region: "region",
      district: "district",
      location: "location",
      description: "description",
      incident_date: "date",
      incident_time: "time",
      reporter_name: "contactName",
      reporter_phone: "contactPhone",
      reporter_email: "contactEmail",
    };

    currentFields.forEach((field) => {
      if (!field.is_required) return;

      if (field.is_system_field) {
        const sysKey = field.system_field_key;
        // Skip non-input system fields
        if (sysKey === "gps_coordinates" || sysKey === "evidence_files" || sysKey === "is_anonymous") return;

        const formKey = sysKey ? systemKeyToFormKey[sysKey] : undefined;
        const value = formKey ? formData[formKey] : undefined;
        const strVal = typeof value === "string" ? value : "";

        if (!strVal || strVal.trim() === "") {
          newErrors[formKey || field.id] = t('report.validation.fieldRequired');
          return;
        }
        if (sysKey === "location" && strVal.length < 3) {
          newErrors.location = t('report.validation.locationMin');
        }
        if (sysKey === "description" && strVal.length < 10) {
          newErrors.description = t('report.validation.descriptionMin');
        }
      } else {
        const value = customFieldValues[field.id];
        if (value === undefined || value === null || (typeof value === "string" && value.trim() === "")) {
          newErrors[field.id] = t('report.validation.fieldRequired');
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      if (currentStep < totalSteps - 1) {
        setCurrentStep(currentStep + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else {
      toast({
        title: t('report.toast.validationError'),
        description: t('report.toast.validationErrorDesc'),
        variant: "destructive",
      });
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateCurrentStep()) {
      toast({
        title: t('report.toast.validationError'),
        description: t('report.toast.validationErrorDesc'),
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const code = generateTrackingCode();
      
      const uploadedFilePaths: string[] = [];
      if (files.length > 0) {
        for (const file of files) {
          const fileExt = file.name.split('.').pop();
          const fileName = `${code}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
          
          const { error: uploadError } = await supabase.storage.from('evidence').upload(fileName, file, { cacheControl: '31536000' });
          
          if (uploadError) {
            console.error('File upload error:', uploadError);
          } else {
            uploadedFilePaths.push(fileName);
          }
        }
      }
      
      const incidentTypeLabel = t(`report.types.${formData.incidentType}`);
      const title = `${incidentTypeLabel} - ${(formData.location as string).substring(0, 50)}`;
      
      // Generate ID client-side to avoid needing SELECT after INSERT
      const incidentId = crypto.randomUUID();
      
      const { error } = await supabase
        .from("incidents")
        .insert({
          id: incidentId,
          tracking_code: code,
          incident_type: formData.incidentType as IncidentType,
          title: title,
          description: formData.description as string,
          location: formData.location as string,
          city: (formData.city as string) || null,
          district: (formData.region as string) || (formData.district as string) || null,
          priority: (formData.priority as string) || null,
          region: (formData.federal_state_region as string) || null,
          incident_date: (formData.date as string) || null,
          incident_time: (formData.time as string) || null,
          reporter_name: formData.anonymous ? null : (formData.contactName as string) || null,
          reporter_phone: formData.anonymous ? null : (formData.contactPhone as string) || null,
          reporter_email: formData.anonymous ? null : (formData.contactEmail as string) || null,
          is_anonymous: formData.anonymous as boolean,
          status: "submitted",
          evidence_files: uploadedFilePaths.length > 0 ? uploadedFilePaths : null,
          latitude: coordinates?.latitude || null,
          longitude: coordinates?.longitude || null,
        });

      if (error) throw error;

      // Insert one row per evidence file into normalized table
      if (uploadedFilePaths.length > 0) {
        const fileRows = uploadedFilePaths.map((fp) => {
          const fileName = fp.split("/").pop() || fp;
          const ext = fileName.includes(".") ? fileName.split(".").pop() || null : null;
          return {
            incident_id: incidentId,
            file_path: fp,
            file_name: fileName,
            file_type: ext,
          };
        });
        const { error: filesError } = await supabase
          .from("incident_evidence_files")
          .insert(fileRows);
        if (filesError) console.error("Error saving evidence file rows:", filesError);
      }

      // Insert GPS location row
      if (coordinates?.latitude && coordinates?.longitude) {
        const { error: locError } = await supabase
          .from("incident_locations")
          .insert({
            incident_id: incidentId,
            latitude: coordinates.latitude,
            longitude: coordinates.longitude,
            source: "reporter",
          });
        if (locError) console.error("Error saving location row:", locError);
      }

      // Save custom form responses using the client-generated ID
      if (formFields) {
        const customFields = formFields.filter(f => !f.is_system_field && f.field_type !== "page_break");
        const responses = customFields
          .filter(f => customFieldValues[f.id] !== undefined)
          .map(f => ({
            field_id: f.id,
            value: customFieldValues[f.id],
          }));

        if (responses.length > 0) {
          await saveFormResponses.mutateAsync({
            incidentId: incidentId,
            responses,
          });
        }
      }

      setTrackingCode(code);
      // Admin notifications are dispatched by a database trigger (pg_net → notify-admin-new-incident)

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

  const resetForm = () => {
    setTrackingCode(null);
    setFormData({
      incidentType: "",
      priority: "",
      city: "",
      federal_state_region: "",
      region: "",
      district: "",
      location: "",
      description: "",
      date: "",
      time: "",
      contactName: "",
      contactPhone: "",
      contactEmail: "",
      anonymous: false,
    });
    setCustomFieldValues({});
    setFiles([]);
    setErrors({});
    setCoordinates(null);
    setCurrentStep(0);
  };

  // Success screen
  if (trackingCode) {
    return (
      <Layout>
        <div className="container-app py-16 lg:py-24">
          <div className="max-w-lg mx-auto text-center">
            <div className="h-20 w-20 rounded-full bg-success/10 text-success flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-10 w-10" />
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground">{t('report.success.title')}</h1>
            <p className="mt-4 text-muted-foreground">{t('report.success.message')}</p>
            
            <div className="mt-8 p-6 rounded-xl bg-muted">
              <p className="text-sm text-muted-foreground mb-2">{t('report.success.trackingCode')}</p>
              <div className="flex items-center justify-center gap-3">
                <p className="text-2xl font-mono font-bold text-primary">{trackingCode}</p>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    navigator.clipboard.writeText(trackingCode);
                    setCopied(true);
                    toast({
                      title: t('report.success.codeCopied'),
                    });
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="h-8 w-8"
                >
                  {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">{t('report.success.saveCode')}</p>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={() => window.location.href = "/track"}>{t('report.success.trackCase')}</Button>
              <Button variant="outline" onClick={resetForm}>{t('report.success.submitAnother')}</Button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Hero */}
      <HeroSection hero={hero}>
          <h1 className="text-3xl lg:text-4xl font-bold">{getText(hero?.title, hero?.title_so) || t('report.title')}</h1>
          <p className="mt-2 text-white/90 max-w-2xl">{getText(hero?.subtitle, hero?.subtitle_so) || t('report.subtitle')}</p>
      </HeroSection>

      {/* Form */}
      <section className="container-app py-8 lg:py-12">
        <div className="max-w-2xl mx-auto">
          {/* Info Banner */}
          {infoBanner?.visible !== false && (
            <div className="mb-8 p-4 rounded-xl bg-info/10 border border-info/20 flex gap-3">
              <Info className="h-5 w-5 text-info shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-foreground">{getText(infoBanner?.title, infoBanner?.title_so) || t('report.infoBanner.title')}</p>
                <p className="text-muted-foreground mt-1">{getText(infoBanner?.description, infoBanner?.description_so) || t('report.infoBanner.description')}</p>
              </div>
            </div>
          )}

          {isLoadingFields ? (
            <div className="space-y-6">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <>
              {/* Step Progress */}
              {totalSteps > 1 && (
                <StepProgress 
                  currentStep={currentStep} 
                  totalSteps={totalSteps}
                  stepLabels={stepLabels}
                />
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Render fields for current step */}
                {currentFields.map((field) => {
                  if (field.is_system_field) {
                    return (
                      <SystemFieldRenderer
                        key={field.id}
                        field={field}
                        formData={formData}
                        setFormData={setFormData}
                        files={files}
                        setFiles={setFiles}
                        coordinates={coordinates}
                        setCoordinates={setCoordinates}
                        errors={errors}
                      />
                    );
                  }

                  return (
                    <DynamicFormField
                      key={field.id}
                      field={field}
                      value={customFieldValues[field.id]}
                      onChange={(value) => setCustomFieldValues({ ...customFieldValues, [field.id]: value })}
                      error={errors[field.id]}
                    />
                  );
                })}

                {/* Navigation Buttons */}
                <div className="flex gap-4 pt-4">
                  {currentStep > 0 && (
                    <Button type="button" variant="outline" onClick={handlePrevious} className="flex-1">
                      <ChevronLeft className="h-4 w-4 mr-2" />
                      {t('report.previous')}
                    </Button>
                  )}
                  
                  {currentStep < totalSteps - 1 ? (
                    <Button type="button" onClick={handleNext} className="flex-1">
                      {t('report.next')}
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  ) : (
                    <Button type="submit" size="lg" className="flex-1" disabled={isSubmitting}>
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
                  )}
                </div>
              </form>
          </>
          )}
        </div>
      </section>

      {/* Additional Sections */}
      {additionalSections.map(section => (
        <SectionRenderer key={section.id} section={section} />
      ))}
    </Layout>
  );
}