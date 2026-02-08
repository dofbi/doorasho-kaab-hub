import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { Database } from "@/integrations/supabase/types";

type Incident = Database["public"]["Tables"]["incidents"]["Row"];

// Restricted incident type without reporter PII
export type RestrictedIncident = Omit<Incident, 'reporter_name' | 'reporter_email' | 'reporter_phone'> & {
  reporter_name: null;
  reporter_email: null;
  reporter_phone: null;
};

// Union type for incident data that may or may not have reporter PII
export type IncidentWithOptionalPII = Incident | RestrictedIncident;

/**
 * Hook to check if current user can view reporter PII
 * Only admins and moderators should have access to reporter contact information
 */
export function useCanViewReporterPII(): boolean {
  const { isAdmin, isModerator } = useAuth();
  return isAdmin || isModerator;
}

/**
 * Fetch incidents based on user role
 * - Admins/Moderators: Full access including reporter PII
 * - Viewers/Supervision: Use restricted view without reporter PII
 */
export async function fetchIncidentsForRole(
  userRole: 'admin' | 'moderator' | 'viewer' | 'supervision' | null
): Promise<{ data: IncidentWithOptionalPII[] | null; error: Error | null }> {
  try {
    // For viewers and supervision, use the restricted view
    if (userRole === 'viewer' || userRole === 'supervision') {
      const { data, error } = await supabase
        .from("incidents_restricted")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      
      // Add null values for reporter fields to match expected type
      const restrictedData = (data || []).map(inc => ({
        ...inc,
        reporter_name: null,
        reporter_email: null,
        reporter_phone: null,
      })) as RestrictedIncident[];
      
      return { data: restrictedData, error: null };
    }
    
    // Admins and moderators get full access
    const { data, error } = await supabase
      .from("incidents")
      .select("*")
      .order("created_at", { ascending: false });
    
    if (error) throw error;
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err as Error };
  }
}

/**
 * Fetch a single incident by ID based on user role
 */
export async function fetchIncidentByIdForRole(
  incidentId: string,
  userRole: 'admin' | 'moderator' | 'viewer' | 'supervision' | null
): Promise<{ data: IncidentWithOptionalPII | null; error: Error | null }> {
  try {
    // For viewers and supervision, use the restricted view
    if (userRole === 'viewer' || userRole === 'supervision') {
      const { data, error } = await supabase
        .from("incidents_restricted")
        .select("*")
        .eq("id", incidentId)
        .maybeSingle();
      
      if (error) throw error;
      if (!data) return { data: null, error: null };
      
      // Add null values for reporter fields
      const restrictedData: RestrictedIncident = {
        ...data,
        reporter_name: null,
        reporter_email: null,
        reporter_phone: null,
      };
      
      return { data: restrictedData, error: null };
    }
    
    // Admins and moderators get full access
    const { data, error } = await supabase
      .from("incidents")
      .select("*")
      .eq("id", incidentId)
      .maybeSingle();
    
    if (error) throw error;
    return { data, error: null };
  } catch (err) {
    return { data: null, error: err as Error };
  }
}

/**
 * Helper to check if an incident has reporter PII available
 */
export function hasReporterPII(incident: IncidentWithOptionalPII): incident is Incident {
  return incident.reporter_name !== null || 
         incident.reporter_email !== null || 
         incident.reporter_phone !== null;
}
