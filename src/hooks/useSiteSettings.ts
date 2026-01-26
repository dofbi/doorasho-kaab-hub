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
}

export interface BrandingSettings {
  primary_color: string;
  site_name: string;
  site_name_so: string;
  tagline: string;
  tagline_so: string;
  favicon_url: string | null;
}

export interface SiteSetting<T = HeaderSettings | FooterSettings | BrandingSettings> {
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
          setting_value: setting.setting_value as unknown as HeaderSettings | FooterSettings | BrandingSettings,
          updated_by: setting.updated_by,
          updated_at: setting.updated_at,
        };
      });
      return settings;
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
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

export function useUpdateSiteSetting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      settingKey,
      value,
    }: {
      settingKey: string;
      value: HeaderSettings | FooterSettings | BrandingSettings;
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
