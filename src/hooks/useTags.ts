import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import type { ContentType } from "./useCategories";

export interface Tag {
  id: string;
  content_type: ContentType;
  name: string;
  name_so: string | null;
  slug: string;
  created_at: string;
}

export interface TagInsert {
  content_type: ContentType;
  name: string;
  name_so?: string;
  slug: string;
}

export function useTags(contentType?: ContentType) {
  return useQuery({
    queryKey: ["tags", contentType],
    queryFn: async () => {
      let query = supabase
        .from("tags")
        .select("*")
        .order("name", { ascending: true });

      if (contentType) {
        query = query.eq("content_type", contentType);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Tag[];
    },
  });
}

export function useCreateTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tag: TagInsert) => {
      const { data, error } = await supabase
        .from("tags")
        .insert(tag)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["tags", variables.content_type] });
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      toast({ title: "Tag created successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create tag", description: error.message, variant: "destructive" });
    },
  });
}

export function useUpdateTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Tag> & { id: string }) => {
      const { data, error } = await supabase
        .from("tags")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      toast({ title: "Tag updated successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to update tag", description: error.message, variant: "destructive" });
    },
  });
}

export function useDeleteTag() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tags").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      toast({ title: "Tag deleted successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Failed to delete tag", description: error.message, variant: "destructive" });
    },
  });
}
