import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import type { Json } from "@/integrations/supabase/types";

export interface NavLink {
  key: string;
  label: string;
  label_so: string;
  href: string;
  visible: boolean;
  sort_order: number;
  children?: NavLink[];
}

// ====== Location options (Federal States & Regions) ======
export interface FederalStateOption {
  key: string;
  label_en: string;
  label_so: string;
  color: string;
  sort_order: number;
}

export interface RegionOption {
  value: string;
  label_en: string;
  label_so: string;
  sort_order: number;
}

export interface LocationsSettings {
  federal_states: FederalStateOption[];
  regions: RegionOption[];
}

export interface HeaderSettings {
  logo_url: string | null;
  logo_text: string;
  nav_links: NavLink[];
  show_search: boolean;
  show_notifications: boolean;
  show_language_switcher: boolean;
}

export interface SocialLinks {
  facebook: string;
  twitter: string;
  instagram: string;
  youtube: string;
}

export interface FooterSectionTitle {
  en: string;
  so: string;
}

export interface FooterSectionTitles {
  contact: FooterSectionTitle;
  social: FooterSectionTitle;
  quick_links: FooterSectionTitle;
  resources: FooterSectionTitle;
}

export interface FooterSettings {
  logo_url: string | null;
  description: string;
  description_so: string;
  contact_phone: string;
  contact_email: string;
  contact_address: string;
  social_links: SocialLinks;
  copyright_text: string;
  copyright_text_so: string;
  quick_links: NavLink[];
  resource_links: NavLink[];
  section_titles?: FooterSectionTitles;
}

export interface BrandingSettings {
  primary_color: string;
  site_name: string;
  site_name_so: string;
  tagline: string;
  tagline_so: string;
  favicon_url: string | null;
}

// System Page Settings Types
export interface CTAButton {
  text: string;
  text_so: string;
  link: string;
  variant: "primary" | "outline";
}

export interface HeroSettings {
  title: string;
  title_so: string;
  title_line2?: string;
  title_line2_so?: string;
  title_line3?: string;
  title_line3_so?: string;
  subtitle: string;
  subtitle_so: string;
  cta_buttons?: CTAButton[];
  background_image?: string;
  overlay_color?: string;
  overlay_opacity?: number;
}

export interface StatItem {
  value: string;
  label: string;
  label_so: string;
  icon: string;
}

export interface CategoryItem {
  key: string;
  label: string;
  label_so: string;
  visible: boolean;
}

export interface QuickActionItem {
  key: string;
  visible: boolean;
  icon: string;
  title: string;
  title_so: string;
  description: string;
  description_so: string;
}

export interface InfoBanner {
  visible: boolean;
  title: string;
  title_so: string;
  description: string;
  description_so: string;
}

export interface HomePageSettings {
  hero: HeroSettings;
  stats: StatItem[];
  quick_actions: QuickActionItem[];
  quick_actions_title?: string;
  quick_actions_title_so?: string;
  quick_actions_subtitle?: string;
  quick_actions_subtitle_so?: string;
}

export interface LearnPageSettings {
  hero: HeroSettings;
  stats: StatItem[];
  categories: CategoryItem[];
}

export interface VoterGuidePageSettings {
  hero: HeroSettings;
  map_height?: number;
  default_zoom?: number;
  default_view?: "list" | "map";
}

export interface UpdatesPageSettings {
  hero: HeroSettings;
  categories: CategoryItem[];
  regions: CategoryItem[];
}

export interface ReportPageSettings {
  hero: HeroSettings;
  info_banner: InfoBanner;
}

export interface TrackPageSettings {
  hero: HeroSettings;
}

export interface ResourcesPageSettings {
  hero: HeroSettings;
  categories: CategoryItem[];
}

// Ambassadors page settings
export interface AmbassadorsHero {
  badge: string;
  badge_so: string;
  title: string;
  title_so: string;
  subtitle: string;
  subtitle_so: string;
  description: string;
  description_so: string;
  primary_cta_text: string;
  primary_cta_text_so: string;
  primary_cta_link: string;
  secondary_cta_text: string;
  secondary_cta_text_so: string;
  secondary_cta_link: string;
  background_image?: string;
  overlay_color?: string;
  overlay_opacity?: number;
}

export interface AmbassadorsAbout {
  title: string;
  title_so: string;
  content: string;
  content_so: string;
}

export interface AmbassadorsIconItem {
  icon: string;
  title: string;
  title_so: string;
  desc?: string;
  desc_so?: string;
}

export interface AmbassadorsSection {
  title: string;
  title_so: string;
  subtitle: string;
  subtitle_so: string;
  items: AmbassadorsIconItem[];
}

export interface AmbassadorsEligibilityItem {
  text: string;
  text_so: string;
}

export interface AmbassadorsEligibility {
  title: string;
  title_so: string;
  subtitle: string;
  subtitle_so: string;
  items: AmbassadorsEligibilityItem[];
}

export interface AmbassadorsApply {
  title: string;
  title_so: string;
  subtitle: string;
  subtitle_so: string;
  steps: AmbassadorsIconItem[];
}

export interface AmbassadorsCTA {
  title: string;
  title_so: string;
  subtitle: string;
  subtitle_so: string;
  button_text: string;
  button_text_so: string;
  button_link: string;
}

export type ApplicationFormFieldType =
  | "text"
  | "email"
  | "tel"
  | "number"
  | "textarea"
  | "select"
  | "checkbox"
  | "radio"
  | "photo"
  | "page_break";

export interface ApplicationFormFieldOption {
  value: string;
  label: string;
  label_so: string;
}

export interface ApplicationFormField {
  key: string;
  type: ApplicationFormFieldType;
  label: string;
  label_so: string;
  placeholder?: string;
  placeholder_so?: string;
  help_text?: string;
  help_text_so?: string;
  required: boolean;
  visible: boolean;
  sort_order: number;
  is_system: boolean;
  options?: ApplicationFormFieldOption[];
}

export interface ApplicationFormSettings {
  page_title?: string;
  page_title_so?: string;
  page_subtitle?: string;
  page_subtitle_so?: string;
  title: string;
  title_so: string;
  subtitle: string;
  subtitle_so: string;
  submit_label: string;
  submit_label_so: string;
  success_title: string;
  success_title_so: string;
  success_message: string;
  success_message_so: string;
  fields: ApplicationFormField[];
}

export interface AmbassadorsPageSettings {
  hero: AmbassadorsHero;
  about: AmbassadorsAbout;
  training: AmbassadorsSection;
  tasks: AmbassadorsSection;
  benefits: AmbassadorsSection;
  eligibility: AmbassadorsEligibility;
  apply: AmbassadorsApply;
  cta: AmbassadorsCTA;
  application_form?: ApplicationFormSettings;
}

// Ambassadors Archive page settings
export interface AmbassadorsArchiveHero {
  badge: string;
  badge_so: string;
  title: string;
  title_so: string;
  subtitle: string;
  subtitle_so: string;
  background_image?: string;
  overlay_color?: string;
  overlay_opacity?: number;
}

export interface AmbassadorsArchiveFilters {
  search_placeholder: string;
  search_placeholder_so: string;
  all_regions_label: string;
  all_regions_label_so: string;
  show_sort: boolean;
}

export interface AmbassadorsArchiveEmptyState {
  message: string;
  message_so: string;
}

export interface AmbassadorsArchivePageSettings {
  hero: AmbassadorsArchiveHero;
  filters: AmbassadorsArchiveFilters;
  empty_state: AmbassadorsArchiveEmptyState;
  page_size: number;
}

export type SystemPageSettingsValue = 
  | HomePageSettings 
  | LearnPageSettings 
  | VoterGuidePageSettings 
  | UpdatesPageSettings 
  | ReportPageSettings 
  | TrackPageSettings 
  | ResourcesPageSettings
  | AmbassadorsPageSettings
  | AmbassadorsArchivePageSettings;

export interface SiteSetting<T = HeaderSettings | FooterSettings | BrandingSettings | SystemPageSettingsValue | LocationsSettings> {
  id: string;
  setting_key: string;
  setting_value: T;
  updated_by: string | null;
  updated_at: string;
}

export function useSiteSettings() {
  return useQuery({
    queryKey: ["site-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*");
      if (error) throw error;

      const settings: Record<string, SiteSetting> = {};
      data.forEach((setting) => {
        settings[setting.setting_key] = {
          id: setting.id,
          setting_key: setting.setting_key,
          setting_value: setting.setting_value as unknown as HeaderSettings | FooterSettings | BrandingSettings | SystemPageSettingsValue | LocationsSettings,
          updated_by: setting.updated_by,
          updated_at: setting.updated_at,
        };
      });
      return settings;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useHeaderSettings() {
  const { data, ...rest } = useSiteSettings();
  return {
    ...rest,
    data: data?.header?.setting_value as HeaderSettings | undefined,
  };
}

export function useFooterSettings() {
  const { data, ...rest } = useSiteSettings();
  return {
    ...rest,
    data: data?.footer?.setting_value as FooterSettings | undefined,
  };
}

export function useBrandingSettings() {
  const { data, ...rest } = useSiteSettings();
  return {
    ...rest,
    data: data?.branding?.setting_value as BrandingSettings | undefined,
  };
}

// System Page Settings Hooks
export function useHomePageSettings() {
  const { data, ...rest } = useSiteSettings();
  return {
    ...rest,
    data: data?.page_home?.setting_value as HomePageSettings | undefined,
  };
}

export function useLearnPageSettings() {
  const { data, ...rest } = useSiteSettings();
  return {
    ...rest,
    data: data?.page_learn?.setting_value as LearnPageSettings | undefined,
  };
}

export function useVoterGuidePageSettings() {
  const { data, ...rest } = useSiteSettings();
  return {
    ...rest,
    data: data?.page_voter_guide?.setting_value as VoterGuidePageSettings | undefined,
  };
}

export function useUpdatesPageSettings() {
  const { data, ...rest } = useSiteSettings();
  return {
    ...rest,
    data: data?.page_updates?.setting_value as UpdatesPageSettings | undefined,
  };
}

export function useReportPageSettings() {
  const { data, ...rest } = useSiteSettings();
  return {
    ...rest,
    data: data?.page_report?.setting_value as ReportPageSettings | undefined,
  };
}

export function useTrackPageSettings() {
  const { data, ...rest } = useSiteSettings();
  return {
    ...rest,
    data: data?.page_track?.setting_value as TrackPageSettings | undefined,
  };
}

export function useResourcesPageSettings() {
  const { data, ...rest } = useSiteSettings();
  return {
    ...rest,
    data: data?.page_resources?.setting_value as ResourcesPageSettings | undefined,
  };
}

export function useAmbassadorsPageSettings() {
  const { data, ...rest } = useSiteSettings();
  return {
    ...rest,
    data: data?.page_ambassadors?.setting_value as AmbassadorsPageSettings | undefined,
  };
}

export function useAmbassadorsArchivePageSettings() {
  const { data, ...rest } = useSiteSettings();
  return {
    ...rest,
    data: data?.page_ambassadors_archive?.setting_value as AmbassadorsArchivePageSettings | undefined,
  };
}

export function useUpdateSiteSetting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      settingKey,
      value,
    }: {
      settingKey: string;
      value: HeaderSettings | FooterSettings | BrandingSettings | SystemPageSettingsValue | LocationsSettings;
    }) => {
      const { data, error } = await supabase
        .from("site_settings")
        .update({ setting_value: value as unknown as Json, updated_at: new Date().toISOString() })
        .eq("setting_key", settingKey)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["site-settings"] });
      toast({ title: "Settings saved successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to save settings", description: error.message, variant: "destructive" });
    },
  });
}

// ====== Locations (Federal States & Regions) hooks ======
export function useLocationsSettings() {
  const { data, ...rest } = useSiteSettings();
  return {
    ...rest,
    data: data?.locations?.setting_value as LocationsSettings | undefined,
  };
}

export function useUpsertLocationsSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (value: LocationsSettings) => {
      // Try update first; if no row exists, insert.
      const { data: existing } = await supabase
        .from("site_settings")
        .select("id")
        .eq("setting_key", "locations")
        .maybeSingle();

      if (existing) {
        const { data, error } = await supabase
          .from("site_settings")
          .update({ setting_value: value as unknown as Json, updated_at: new Date().toISOString() })
          .eq("setting_key", "locations")
          .select()
          .single();
        if (error) throw error;
        return data;
      }
      const { data, error } = await supabase
        .from("site_settings")
        .insert({ setting_key: "locations", setting_value: value as unknown as Json })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["site-settings"] });
      toast({ title: "Locations saved" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to save locations", description: error.message, variant: "destructive" });
    },
  });
}
