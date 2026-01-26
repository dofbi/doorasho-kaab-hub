import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import type { Json } from "@/integrations/supabase/types";

export interface Page {
  id: string;
  title: string;
  title_so: string | null;
  slug: string;
  description: string | null;
  description_so: string | null;
  is_published: boolean;
  published_at: string | null;
  meta_title: string | null;
  meta_description: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface PageSection {
  id: string;
  page_id: string;
  section_type: string;
  title: string | null;
  title_so: string | null;
  content: string | null;
  content_so: string | null;
  settings: Json;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface PageInsert {
  title: string;
  title_so?: string;
  slug: string;
  description?: string;
  description_so?: string;
  meta_title?: string;
  meta_description?: string;
}

export interface PageSectionInsert {
  page_id: string;
  section_type: string;
  title?: string;
  title_so?: string;
  content?: string;
  content_so?: string;
  settings?: Json;
  sort_order?: number;
  is_visible?: boolean;
}

export function usePages() {
  return useQuery({
    queryKey: ["pages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pages")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Page[];
    },
  });
}

export function usePage(id: string | undefined) {
  return useQuery({
    queryKey: ["pages", id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("pages")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data as Page | null;
    },
    enabled: !!id,
  });
}

export function usePageBySlug(slug: string | undefined) {
  return useQuery({
    queryKey: ["pages", "slug", slug],
    queryFn: async () => {
      if (!slug) return null;
      const { data, error } = await supabase
        .from("pages")
        .select("*")
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();
      if (error) throw error;
      return data as Page | null;
    },
    enabled: !!slug,
  });
}

export function usePageSections(pageId: string | undefined) {
  return useQuery({
    queryKey: ["page-sections", pageId],
    queryFn: async () => {
      if (!pageId) return [];
      const { data, error } = await supabase
        .from("page_sections")
        .select("*")
        .eq("page_id", pageId)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data as PageSection[];
    },
    enabled: !!pageId,
  });
}

export function useCreatePage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (page: PageInsert) => {
      const { data, error } = await supabase
        .from("pages")
        .insert(page)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pages"] });
      toast({ title: "Page created successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create page", description: error.message, variant: "destructive" });
    },
  });
}

export function useUpdatePage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Page> & { id: string }) => {
      const { data, error } = await supabase
        .from("pages")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["pages"] });
      queryClient.invalidateQueries({ queryKey: ["pages", data.id] });
      toast({ title: "Page updated successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update page", description: error.message, variant: "destructive" });
    },
  });
}

export function useDeletePage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("pages").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pages"] });
      toast({ title: "Page deleted successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to delete page", description: error.message, variant: "destructive" });
    },
  });
}

export function useCreatePageSection() {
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
        settings: section.settings ?? {},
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
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create section", description: error.message, variant: "destructive" });
    },
  });
}

export function useUpdatePageSection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, settings, ...updates }: Partial<PageSection> & { id: string }) => {
      const updateData = {
        ...updates,
        ...(settings !== undefined && { settings }),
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

export function useDeletePageSection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, pageId }: { id: string; pageId: string }) => {
      const { error } = await supabase.from("page_sections").delete().eq("id", id);
      if (error) throw error;
      return pageId;
    },
    onSuccess: (pageId) => {
      queryClient.invalidateQueries({ queryKey: ["page-sections", pageId] });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to delete section", description: error.message, variant: "destructive" });
    },
  });
}

export function useReorderPageSections() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ pageId, sections }: { pageId: string; sections: { id: string; sort_order: number }[] }) => {
      // Update each section's sort_order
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

export function useDuplicatePage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (pageId: string) => {
      // 1. Fetch the original page
      const { data: originalPage, error: pageError } = await supabase
        .from("pages")
        .select("*")
        .eq("id", pageId)
        .single();
      
      if (pageError || !originalPage) {
        throw new Error(pageError?.message || "Page not found");
      }

      // 2. Fetch all sections for the original page
      const { data: originalSections, error: sectionsError } = await supabase
        .from("page_sections")
        .select("*")
        .eq("page_id", pageId)
        .order("sort_order", { ascending: true });
      
      if (sectionsError) {
        throw new Error(sectionsError.message);
      }

      // 3. Generate new title and slug
      const newTitle = `${originalPage.title} (Copy)`;
      const newTitleSo = originalPage.title_so ? `${originalPage.title_so} (Copy)` : null;
      
      // Generate unique slug
      let baseSlug = `${originalPage.slug}-copy`;
      let newSlug = baseSlug;
      let counter = 1;
      
      // Check if slug exists and increment counter if needed
      while (true) {
        const { data: existingPage } = await supabase
          .from("pages")
          .select("id")
          .eq("slug", newSlug)
          .maybeSingle();
        
        if (!existingPage) break;
        counter++;
        newSlug = `${baseSlug}-${counter}`;
      }

      // 4. Create the new page (as draft)
      const { data: newPage, error: createError } = await supabase
        .from("pages")
        .insert({
          title: newTitle,
          title_so: newTitleSo,
          slug: newSlug,
          description: originalPage.description,
          description_so: originalPage.description_so,
          meta_title: originalPage.meta_title,
          meta_description: originalPage.meta_description,
          is_published: false,
          published_at: null,
        })
        .select()
        .single();
      
      if (createError || !newPage) {
        throw new Error(createError?.message || "Failed to create page copy");
      }

      // 5. Copy all sections to the new page
      if (originalSections && originalSections.length > 0) {
        const newSections = originalSections.map((section) => ({
          page_id: newPage.id,
          section_type: section.section_type,
          title: section.title,
          title_so: section.title_so,
          content: section.content,
          content_so: section.content_so,
          settings: section.settings,
          sort_order: section.sort_order,
          is_visible: section.is_visible,
        }));

        const { error: sectionsInsertError } = await supabase
          .from("page_sections")
          .insert(newSections);
        
        if (sectionsInsertError) {
          // Rollback: delete the new page if sections failed
          await supabase.from("pages").delete().eq("id", newPage.id);
          throw new Error(sectionsInsertError.message);
        }
      }

      return newPage as Page;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pages"] });
      toast({ title: "Page duplicated successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to duplicate page", description: error.message, variant: "destructive" });
    },
  });
}
