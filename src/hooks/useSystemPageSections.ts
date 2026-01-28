import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { PageSection, PageSectionInsert } from "./usePages";
import { toast } from "@/hooks/use-toast";
import type { Json } from "@/integrations/supabase/types";

// System page slugs mapping
export const SYSTEM_PAGE_SLUGS = {
  home: "__system_home",
  learn: "__system_learn",
  "voter-guide": "__system_voter_guide",
  updates: "__system_updates",
  report: "__system_report",
  track: "__system_track",
  resources: "__system_resources",
} as const;

export type SystemPageKey = keyof typeof SYSTEM_PAGE_SLUGS;

export function useSystemPageId(systemSlug: string) {
  return useQuery({
    queryKey: ["system-page-id", systemSlug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pages")
        .select("id")
        .eq("slug", systemSlug)
        .eq("is_system_page", true)
        .maybeSingle();
      
      if (error) throw error;
      return data?.id || null;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useSystemPageSections(systemSlug: string) {
  const { data: pageId, isLoading: isLoadingPageId } = useSystemPageId(systemSlug);
  
  const sectionsQuery = useQuery({
    queryKey: ["page-sections", pageId],
    queryFn: async () => {
      if (!pageId) return [];
      const { data, error } = await supabase
        .from("page_sections")
        .select("*")
        .eq("page_id", pageId)
        .order("sort_order", { ascending: true });
      
      if (error) throw error;
      return (data || []) as PageSection[];
    },
    enabled: !!pageId,
  });

  return {
    ...sectionsQuery,
    isLoading: isLoadingPageId || sectionsQuery.isLoading,
    pageId,
  };
}

export function useCreateSystemPageSection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (section: PageSectionInsert) => {
      const insertData = {
        page_id: section.page_id,
        section_type: section.section_type,
        title: section.title,
        title_so: section.title_so,
        content: section.content,
        content_so: section.content_so,
        settings: (section.settings ?? {}) as Json,
        sort_order: section.sort_order ?? 0,
        is_visible: section.is_visible ?? true,
      };
      const { data, error } = await supabase
        .from("page_sections")
        .insert(insertData)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["page-sections", data.page_id] });
      toast({ title: "Section added successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to add section", description: error.message, variant: "destructive" });
    },
  });
}

export function useUpdateSystemPageSection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, settings, ...updates }: Partial<PageSection> & { id: string }) => {
      const updateData = {
        ...updates,
        ...(settings !== undefined && { settings: settings as Json }),
      };
      const { data, error } = await supabase
        .from("page_sections")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["page-sections", data.page_id] });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update section", description: error.message, variant: "destructive" });
    },
  });
}

export function useDeleteSystemPageSection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, pageId }: { id: string; pageId: string }) => {
      const { error } = await supabase.from("page_sections").delete().eq("id", id);
      if (error) throw error;
      return pageId;
    },
    onSuccess: (pageId) => {
      queryClient.invalidateQueries({ queryKey: ["page-sections", pageId] });
      toast({ title: "Section deleted successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to delete section", description: error.message, variant: "destructive" });
    },
  });
}

export function useReorderSystemPageSections() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ pageId, sections }: { pageId: string; sections: { id: string; sort_order: number }[] }) => {
      const updates = sections.map((section) =>
        supabase
          .from("page_sections")
          .update({ sort_order: section.sort_order })
          .eq("id", section.id)
      );
      
      const results = await Promise.all(updates);
      const errors = results.filter((r) => r.error);
      if (errors.length > 0) {
        throw new Error(errors[0].error?.message || "Failed to reorder sections");
      }
      return pageId;
    },
    onSuccess: (pageId) => {
      queryClient.invalidateQueries({ queryKey: ["page-sections", pageId] });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to reorder sections", description: error.message, variant: "destructive" });
    },
  });
}
