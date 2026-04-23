import type { IncidentFormField, FormFieldOption } from "@/hooks/useIncidentForm";

export type SupportedLanguage = "en" | "so";

export const FALLBACK_INCIDENT_TYPE_OPTIONS: FormFieldOption[] = [
  { value: "voter_intimidation", label: "Voter Intimidation", label_so: "Cabsi Gelinta Codbixiyaha" },
  { value: "ballot_tampering", label: "Ballot Tampering", label_so: "Farsamaynta Warqadda Codaynta" },
  { value: "polling_station_issues", label: "Polling Station Issues", label_so: "Dhibaatooyinka Goobta Codbixinta" },
  { value: "registration_problems", label: "Registration Problems", label_so: "Dhibaatooyinka Diiwaangelinta" },
  { value: "campaign_violations", label: "Campaign Violations", label_so: "Ku Xadgudubka Ololaha" },
  { value: "accessibility_issues", label: "Accessibility Issues", label_so: "Dhibaatooyinka Helitaanka" },
  { value: "other", label: "Other", label_so: "Kuwa Kale" },
];

export const FALLBACK_REGION_OPTIONS: FormFieldOption[] = [
  { value: "awdal", label: "Awdal", label_so: "Awdal" },
  { value: "bakool", label: "Bakool", label_so: "Bakool" },
  { value: "banaadir", label: "Banaadir", label_so: "Banaadir" },
  { value: "bari", label: "Bari", label_so: "Bari" },
  { value: "bay", label: "Bay", label_so: "Bay" },
  { value: "galguduud", label: "Galguduud", label_so: "Galguduud" },
  { value: "gedo", label: "Gedo", label_so: "Gedo" },
  { value: "hiiraan", label: "Hiiraan", label_so: "Hiiraan" },
  { value: "jubbada_dhexe", label: "Jubbada Dhexe", label_so: "Jubbada Dhexe" },
  { value: "jubbada_hoose", label: "Jubbada Hoose", label_so: "Jubbada Hoose" },
  { value: "mudug", label: "Mudug", label_so: "Mudug" },
  { value: "nugaal", label: "Nugaal", label_so: "Nugaal" },
  { value: "sanaag", label: "Sanaag", label_so: "Sanaag" },
  { value: "shabeellaha_dhexe", label: "Shabeellaha Dhexe", label_so: "Shabeellaha Dhexe" },
  { value: "shabeellaha_hoose", label: "Shabeellaha Hoose", label_so: "Shabeellaha Hoose" },
  { value: "sool", label: "Sool", label_so: "Sool" },
  { value: "togdheer", label: "Togdheer", label_so: "Togdheer" },
  { value: "woqooyi_galbeed", label: "Woqooyi Galbeed", label_so: "Woqooyi Galbeed" },
  { value: "saaxil", label: "Saaxil", label_so: "Saaxil" },
  { value: "selal", label: "Selal", label_so: "Selal" },
  { value: "haylaan", label: "Haylaan", label_so: "Haylaan" },
  { value: "karkaar", label: "Karkaar", label_so: "Karkaar" },
  { value: "raascaseyr", label: "Raascaseyr", label_so: "Raascaseyr" },
  { value: "cayn", label: "Cayn", label_so: "Cayn" },
  { value: "maroodijeex", label: "Maroodijeex", label_so: "Maroodijeex" },
];

export const FALLBACK_PRIORITY_OPTIONS: FormFieldOption[] = [
  { value: "low", label: "Low", label_so: "Hoose" },
  { value: "medium", label: "Medium", label_so: "Dhexe" },
  { value: "high", label: "High", label_so: "Sare" },
  { value: "critical", label: "Critical", label_so: "Aad u degdeg ah" },
];

export const SYSTEM_FIELD_FORM_KEYS: Record<string, string> = {
  incident_type: "incidentType",
  priority: "priority",
  city: "city",
  region: "region",
  district: "district",
  location: "location",
  description: "description",
  incident_date: "date",
  incident_time: "time",
  reporter_name: "contactName",
  reporter_phone: "contactPhone",
  reporter_email: "contactEmail",
  is_anonymous: "anonymous",
};

export function getLocalizedFieldLabel(field: IncidentFormField, language: SupportedLanguage) {
  return language === "so" && field.label_so ? field.label_so : field.label;
}

export function getLocalizedFieldPlaceholder(field: IncidentFormField, language: SupportedLanguage) {
  return language === "so" && field.placeholder_so ? field.placeholder_so : field.placeholder || "";
}

export function getLocalizedFieldHelpText(field: IncidentFormField, language: SupportedLanguage) {
  return language === "so" && field.settings?.helpText_so
    ? field.settings.helpText_so
    : field.settings?.helpText || "";
}

export function getLocalizedOptionLabel(option: FormFieldOption, language: SupportedLanguage) {
  return language === "so" && option.label_so ? option.label_so : option.label;
}

export function getSystemFieldOptions(field: IncidentFormField): FormFieldOption[] {
  if (field.options?.length) {
    return field.options;
  }

  switch (field.system_field_key) {
    case "incident_type":
      return FALLBACK_INCIDENT_TYPE_OPTIONS;
    case "region":
    case "admin_region":
      return FALLBACK_REGION_OPTIONS;
    case "priority":
      return FALLBACK_PRIORITY_OPTIONS;
    default:
      return [];
  }
}

export function getSystemFieldValue(formData: Record<string, unknown>, systemFieldKey: string | null) {
  if (!systemFieldKey) return undefined;
  const binding = SYSTEM_FIELD_FORM_KEYS[systemFieldKey];
  return binding ? formData[binding] : undefined;
}