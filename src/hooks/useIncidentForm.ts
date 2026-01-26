import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

export interface FormFieldOption {
  value: string;
  label: string;
  label_so?: string;
}

export interface FormFieldValidation {
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  min?: number;
  max?: number;
}

export interface FormFieldSettings {
  icon?: string;
  rows?: number;
  accept?: string;
  multiple?: boolean;
  conditionalOn?: string;
  showWhen?: boolean;
  helpText?: string;
  helpText_so?: string;
  width?: "full" | "half";
}

export interface IncidentFormField {
  id: string;
  field_type: "text" | "textarea" | "select" | "radio" | "checkbox" | "date" | "time" | "file" | "page_break";
  label: string;
  label_so: string | null;
  placeholder: string | null;
  placeholder_so: string | null;
  is_required: boolean;
  is_active: boolean;
  sort_order: number;
  options: FormFieldOption[];
  validation: FormFieldValidation;
  settings: FormFieldSettings;
  is_system_field: boolean;
  system_field_key: string | null;
  created_at: string;
  updated_at: string;
}

export interface IncidentFormResponse {
  id: string;
  incident_id: string;
  field_id: string;
  value: unknown;
  created_at: string;
}

// Fetch all form fields (for admin)
export function useIncidentFormFields() {
  return useQuery({
    queryKey: ["incident-form-fields"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("incident_form_fields")
        .select("*")
        .order("sort_order", { ascending: true });

      if (error) throw error;
      return data as unknown as IncidentFormField[];
    },
  });
}

// Fetch active form fields (for public form)
export function useActiveFormFields() {
  return useQuery({
    queryKey: ["active-form-fields"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("incident_form_fields")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (error) throw error;
      return data as unknown as IncidentFormField[];
    },
  });
}

// Create form field
export function useCreateFormField() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (field: Partial<IncidentFormField>) => {
      const { data, error } = await supabase
        .from("incident_form_fields")
        .insert(field as never)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incident-form-fields"] });
      toast({ title: "Field created successfully" });
    },
    onError: (error) => {
      toast({
        title: "Error creating field",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Update form field
export function useUpdateFormField() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<IncidentFormField> & { id: string }) => {
      const { data, error } = await supabase
        .from("incident_form_fields")
        .update(updates as never)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incident-form-fields"] });
      toast({ title: "Field updated successfully" });
    },
    onError: (error) => {
      toast({
        title: "Error updating field",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Delete form field
export function useDeleteFormField() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("incident_form_fields")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incident-form-fields"] });
      toast({ title: "Field deleted successfully" });
    },
    onError: (error) => {
      toast({
        title: "Error deleting field",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Reorder form fields
export function useReorderFormFields() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (fields: { id: string; sort_order: number }[]) => {
      const updates = fields.map(({ id, sort_order }) =>
        supabase
          .from("incident_form_fields")
          .update({ sort_order } as never)
          .eq("id", id)
      );

      await Promise.all(updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incident-form-fields"] });
    },
    onError: (error) => {
      toast({
        title: "Error reordering fields",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Fetch form responses for an incident
export function useIncidentFormResponses(incidentId: string) {
  return useQuery({
    queryKey: ["incident-form-responses", incidentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("incident_form_responses")
        .select("*, field:incident_form_fields(*)")
        .eq("incident_id", incidentId);

      if (error) throw error;
      return data as unknown as (IncidentFormResponse & { field: IncidentFormField })[];
    },
    enabled: !!incidentId,
  });
}

// Save form responses
export function useSaveFormResponses() {
  return useMutation({
    mutationFn: async ({
      incidentId,
      responses,
    }: {
      incidentId: string;
      responses: { field_id: string; value: unknown }[];
    }) => {
      const { error } = await supabase.from("incident_form_responses").insert(
        responses.map((r) => ({
          incident_id: incidentId,
          field_id: r.field_id,
          value: r.value,
        })) as never[]
      );

      if (error) throw error;
    },
    onError: (error) => {
      console.error("Error saving form responses:", error);
    },
  });
}
