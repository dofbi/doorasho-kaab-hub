import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import type { Json } from "@/integrations/supabase/types";

export type WidgetType = 
  | "recent_news" 
  | "featured_courses" 
  | "banner" 
  | "html" 
  | "video" 
  | "announcements"
  | "image_gallery";

export interface Widget {
  id: string;
  name: string;
  widget_type: WidgetType;
  settings: Json;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface WidgetInsert {
  name: string;
  widget_type: WidgetType;
  settings?: Json;
  is_active?: boolean;
}

export interface PageWidget {
  id: string;
  page_id: string;
  widget_id: string;
  section_id: string | null;
  position: string;
  sort_order: number;
  created_at: string;
  widget?: Widget;
}

export function useWidgets(activeOnly = false) {
  return useQuery({
    queryKey: ["widgets", activeOnly],
    queryFn: async () => {
      let query = supabase
        .from("widgets")
        .select("*")
        .order("created_at", { ascending: false });

      if (activeOnly) {
        query = query.eq("is_active", true);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Widget[];
    },
  });
}

export function useWidget(id: string | undefined) {
  return useQuery({
    queryKey: ["widgets", id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("widgets")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data as Widget | null;
    },
    enabled: !!id,
  });
}

export function useCreateWidget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (widget: WidgetInsert) => {
      const insertData = {
        name: widget.name,
        widget_type: widget.widget_type,
        settings: widget.settings ?? {},
        is_active: widget.is_active ?? true,
      };
      const { data, error } = await supabase
        .from("widgets")
        .insert(insertData)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["widgets"] });
      toast({ title: "Widget created successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create widget", description: error.message, variant: "destructive" });
    },
  });
}

export function useUpdateWidget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, settings, ...updates }: Partial<Widget> & { id: string }) => {
      const updateData = {
        ...updates,
        ...(settings !== undefined && { settings }),
      };
      const { data, error } = await supabase
        .from("widgets")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["widgets"] });
      queryClient.invalidateQueries({ queryKey: ["widgets", data.id] });
      toast({ title: "Widget updated successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update widget", description: error.message, variant: "destructive" });
    },
  });
}

export function useDeleteWidget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("widgets").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["widgets"] });
      toast({ title: "Widget deleted successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to delete widget", description: error.message, variant: "destructive" });
    },
  });
}

export function usePageWidgets(pageId: string | undefined) {
  return useQuery({
    queryKey: ["page-widgets", pageId],
    queryFn: async () => {
      if (!pageId) return [];
      const { data, error } = await supabase
        .from("page_widgets")
        .select("*, widget:widgets(*)")
        .eq("page_id", pageId)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data as PageWidget[];
    },
    enabled: !!pageId,
  });
}

export function useSectionWidgets(sectionId: string | undefined) {
  return useQuery({
    queryKey: ["section-widgets", sectionId],
    queryFn: async () => {
      if (!sectionId) return [];
      const { data, error } = await supabase
        .from("page_widgets")
        .select("*, widget:widgets(*)")
        .eq("section_id", sectionId)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data as PageWidget[];
    },
    enabled: !!sectionId,
  });
}

export function useCreatePageWidget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { page_id: string; widget_id: string; section_id?: string; position?: string; sort_order?: number }) => {
      const { data: result, error } = await supabase
        .from("page_widgets")
        .insert({
          page_id: data.page_id,
          widget_id: data.widget_id,
          section_id: data.section_id || null,
          position: data.position || "main",
          sort_order: data.sort_order ?? 0,
        })
        .select("*, widget:widgets(*)")
        .single();
      if (error) throw error;
      return result;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["page-widgets", data.page_id] });
      if (data.section_id) {
        queryClient.invalidateQueries({ queryKey: ["section-widgets", data.section_id] });
      }
      toast({ title: "Widget added successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to add widget", description: error.message, variant: "destructive" });
    },
  });
}

export function useDeletePageWidget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, pageId, sectionId }: { id: string; pageId: string; sectionId?: string }) => {
      const { error } = await supabase.from("page_widgets").delete().eq("id", id);
      if (error) throw error;
      return { pageId, sectionId };
    },
    onSuccess: ({ pageId, sectionId }) => {
      queryClient.invalidateQueries({ queryKey: ["page-widgets", pageId] });
      if (sectionId) {
        queryClient.invalidateQueries({ queryKey: ["section-widgets", sectionId] });
      }
      toast({ title: "Widget removed successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to remove widget", description: error.message, variant: "destructive" });
    },
  });
}
