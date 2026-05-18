import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  User,
  Mail,
  Phone,
  FileText,
  Send,
  Loader2,
  ImageIcon,
  Film,
  ExternalLink,
  MessageSquare,
  UserCheck,
  History,
  ArrowRight,
  Navigation,
  MapPinned,
  ClipboardList,
  Trash2,
  FileDown,
} from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useHeaderSettings } from "@/hooks/useSiteSettings";

const toTitleCase = (str: string | null | undefined): string => {
  if (!str) return "";
  return str.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
};
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useIncidentFormResponses } from "@/hooks/useIncidentForm";
import { 
  fetchIncidentByIdForRole, 
  useCanViewReporterPII, 
  type IncidentWithOptionalPII 
} from "@/hooks/useIncidents";
import type { Database } from "@/integrations/supabase/types";

type Incident = Database["public"]["Tables"]["incidents"]["Row"];
type IncidentNote = Database["public"]["Tables"]["incident_notes"]["Row"];
type IncidentStatus = Database["public"]["Enums"]["incident_status"];

import {
  INCIDENT_STATUS_CONFIG as statusConfig,
  INCIDENT_TYPE_LABELS as incidentTypeLabels,
  SOMALI_REGION_CONFIG,
} from "@/lib/incidentBadges";

interface EvidenceFile {
  path: string;
  url: string;
  isImage: boolean;
}

interface TeamMember {
  user_id: string;
  role: string;
  profile: {
    email: string;
    full_name: string | null;
    polling_station_id?: string | null;
  } | null;
  pollingStation?: {
    name: string;
    federal_state: string | null;
  } | null;
}

interface StatusHistoryEntry {
  id: string;
  old_status: IncidentStatus;
  new_status: IncidentStatus;
  changed_by: string;
  notes: string | null;
  created_at: string;
  changedByProfile?: {
    email: string;
    full_name: string | null;
  } | null;
}

type IncidentFormResponseWithField = Database["public"]["Tables"]["incident_form_responses"]["Row"] & {
  field: {
    label: string;
    system_field_key: string | null;
    is_system_field: boolean | null;
  };
};

const normalizeResponseKey = (value: string | null | undefined) =>
  value?.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "";

const formatDisplayText = (value: string | null | undefined): string => {
  if (!value) return "";

  return toTitleCase(
    value
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  );
};

const formatResponseValue = (value: unknown): string => {
  if (value === null || value === undefined) return "";

  if (typeof value === "boolean") return value ? "Yes" : "No";

  if (typeof value === "string") return formatDisplayText(value) || value.trim();

  if (typeof value === "number") return String(value);

  if (Array.isArray(value)) {
    return value
      .map((item) => formatResponseValue(item))
      .filter(Boolean)
      .join(", ");
  }

  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    const preferredValue = [record.label, record.value, record.name].find(
      (item): item is string => typeof item === "string" && item.trim().length > 0
    );

    return preferredValue ? formatDisplayText(preferredValue) || preferredValue : JSON.stringify(value);
  }

  return String(value);
};

export default function AdminIncidentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, userRole, isAdmin, isModerator, isViewer, isSupervision } = useAuth();
  const canViewReporterPII = useCanViewReporterPII();
  const { data: headerSettings } = useHeaderSettings();

  const [incident, setIncident] = useState<IncidentWithOptionalPII | null>(null);
  const [notes, setNotes] = useState<IncidentNote[]>([]);
  const [evidenceFiles, setEvidenceFiles] = useState<EvidenceFile[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [statusHistory, setStatusHistory] = useState<StatusHistoryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [newNote, setNewNote] = useState("");
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<IncidentStatus | "">("");
  const [selectedAssignee, setSelectedAssignee] = useState<string>("");
  const [resolution, setResolution] = useState("");
  
  // Coordinate editing
  const [editingCoords, setEditingCoords] = useState(false);
  const [coordLatitude, setCoordLatitude] = useState<string>("");
  const [coordLongitude, setCoordLongitude] = useState<string>("");
  const [isSavingCoords, setIsSavingCoords] = useState(false);
  
  // Delete state
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Pending status for viewer workflow
  const [isRequestingStatus, setIsRequestingStatus] = useState(false);

  // Custom form responses
  const { data: customResponses = [] } = useIncidentFormResponses(id || "");

  const responseLookup = useMemo(() => {
    const lookup = new Map<string, IncidentFormResponseWithField>();

    (customResponses as IncidentFormResponseWithField[]).forEach((response) => {
      const keys = [response.field.system_field_key, response.field.label, normalizeResponseKey(response.field.label)];

      keys.forEach((key) => {
        const normalizedKey = normalizeResponseKey(key);
        if (normalizedKey && !lookup.has(normalizedKey)) {
          lookup.set(normalizedKey, response);
        }
      });
    });

    return lookup;
  }, [customResponses]);

  const regionFallbackResponse = responseLookup.get("region");
  const districtValue = formatDisplayText((incident as { district?: string | null } | null)?.district);
  const fallbackRegionValue = formatResponseValue(regionFallbackResponse?.value);
  const isUsingRegionFallback = !districtValue && !!fallbackRegionValue;
  const incidentRegionValue = incident?.region
    ? toTitleCase(incident.region.replace(/_/g, " "))
    : "";
  const resolvedRegionValue =
    districtValue || fallbackRegionValue || incidentRegionValue || "Not specified";

  const visibleCustomResponses = useMemo(
    () =>
      (customResponses as IncidentFormResponseWithField[]).filter((response) => {
        if (response.field.is_system_field) return false;
        if (!isUsingRegionFallback) return true;
        return response.id !== regionFallbackResponse?.id;
      }),
    [customResponses, isUsingRegionFallback, regionFallbackResponse?.id]
  );

  useEffect(() => {
    const fetchIncident = async () => {
      if (!id) return;

      try {
        // Use role-based fetch to protect reporter PII
        const { data: incidentData, error: incidentError } = await fetchIncidentByIdForRole(id, userRole);

        if (incidentError) throw incidentError;
        if (!incidentData) {
          navigate("/admin/incidents");
          return;
        }

        setIncident(incidentData);
        setSelectedStatus(incidentData.status);
        setSelectedAssignee(incidentData.assigned_to || "");
        setResolution(incidentData.resolution || "");
        setCoordLatitude(incidentData.latitude?.toString() || "");
        setCoordLongitude(incidentData.longitude?.toString() || "");

        // Helper: enrich team members with polling station info
        const enrichMembers = async (
          rolesData: Array<{ user_id: string; role: string }>,
        ): Promise<TeamMember[]> => {
          const userIds = rolesData.map((r) => r.user_id);
          if (userIds.length === 0) return [];
          const { data: profilesData } = await supabase
            .from("profiles")
            .select("id, email, full_name, polling_station_id")
            .in("id", userIds);

          const stationIds = (profilesData || [])
            .map((p) => p.polling_station_id)
            .filter((sid): sid is string => !!sid);
          let stationsById = new Map<string, { name: string; federal_state: string | null }>();
          if (stationIds.length > 0) {
            const { data: stationsData } = await supabase
              .from("polling_stations")
              .select("id, name, federal_state")
              .in("id", stationIds);
            stationsById = new Map(
              (stationsData || []).map((s) => [s.id, { name: s.name, federal_state: s.federal_state }]),
            );
          }

          return rolesData.map((role) => {
            const profile = profilesData?.find((p) => p.id === role.user_id) || null;
            const stationId = profile?.polling_station_id;
            return {
              user_id: role.user_id,
              role: role.role,
              profile,
              pollingStation: stationId ? stationsById.get(stationId) || null : null,
            };
          });
        };

        // Fetch team members based on user role
        if (isAdmin) {
          // Admins can assign to anyone (all roles)
          const { data: rolesData, error: rolesError } = await supabase
            .from("user_roles")
            .select("user_id, role");

          if (!rolesError && rolesData) {
            setTeamMembers(await enrichMembers(rolesData));
          }
        } else if (isModerator && user) {
          // Moderators can only assign to viewers they created
          const { data: rolesData, error: rolesError } = await supabase
            .from("user_roles")
            .select("user_id, role")
            .eq("role", "viewer")
            .eq("created_by", user.id);

          if (!rolesError && rolesData) {
            setTeamMembers(await enrichMembers(rolesData));
          }
        }

        // Fetch notes
        const { data: notesData, error: notesError } = await supabase
          .from("incident_notes")
          .select("*")
          .eq("incident_id", id)
          .order("created_at", { ascending: false });

        if (!notesError && notesData) {
          setNotes(notesData);
        }

        // Fetch status history
        const { data: historyData } = await supabase
          .from("status_history")
          .select("*")
          .eq("incident_id", id)
          .order("created_at", { ascending: false });

        if (historyData && historyData.length > 0) {
          const changedByIds = [...new Set(historyData.map((h) => h.changed_by))];
          const { data: historyProfiles } = await supabase
            .from("profiles")
            .select("id, email, full_name")
            .in("id", changedByIds);

          const historyWithProfiles: StatusHistoryEntry[] = historyData.map((h) => ({
            ...h,
            changedByProfile: historyProfiles?.find((p) => p.id === h.changed_by) || null,
          }));
          setStatusHistory(historyWithProfiles);
        }

        // Fetch evidence files
        if (incidentData.evidence_files && incidentData.evidence_files.length > 0) {
          const files: EvidenceFile[] = [];
          for (const filePath of incidentData.evidence_files) {
            const ext = filePath.split(".").pop()?.toLowerCase().split("?")[0] || "";
            const isImage = ["jpg", "jpeg", "png", "gif", "webp", "bmp"].includes(ext);

            // Absolute URLs (e.g. imported evidence) — use directly.
            if (/^https?:\/\//i.test(filePath)) {
              files.push({ path: filePath, url: filePath, isImage });
              continue;
            }

            const { data } = await supabase.storage
              .from("evidence")
              .createSignedUrl(filePath, 3600);

            if (data?.signedUrl) {
              files.push({ path: filePath, url: data.signedUrl, isImage });
            }
          }
          setEvidenceFiles(files);
        }
      } catch (err) {
        console.error("Error fetching incident:", err);
        toast({
          title: "Error",
          description: "Failed to load incident details",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchIncident();
  }, [id, navigate, toast, isAdmin, isModerator, user, userRole]);

  const sendStatusNotification = async (
    oldStatus: IncidentStatus,
    newStatus: IncidentStatus,
    resolutionText?: string
  ): Promise<{ sent: boolean; reason?: string }> => {
    // Don't send if anonymous or no email
    if (incident?.is_anonymous) {
      return { sent: false, reason: "Reporter is anonymous" };
    }
    
    if (!incident?.reporter_email) {
      return { sent: false, reason: "No reporter email provided" };
    }

    try {
      const response = await fetch(
        "https://xclymrsgvnenmdndratd.supabase.co/functions/v1/send-status-notification",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reporterEmail: incident.reporter_email,
            reporterName: incident.reporter_name,
            trackingCode: incident.tracking_code,
            incidentTitle: incident.title,
            oldStatus,
            newStatus,
            resolution: resolutionText,
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Failed to send notification:", errorText);
        return { sent: false, reason: "Email service error" };
      }

      return { sent: true };
    } catch (err) {
      console.error("Error sending notification:", err);
      return { sent: false, reason: "Network error" };
    }
  };

  // Handler for viewers to REQUEST status changes (pending approval)
  const handleRequestStatusChange = async () => {
    if (!incident || !selectedStatus || selectedStatus === incident.status || !user) return;

    setIsRequestingStatus(true);
    
    try {
      const { error } = await supabase
        .from("incidents")
        .update({
          pending_status: selectedStatus,
          pending_status_requested_by: user.id,
          pending_status_requested_at: new Date().toISOString(),
        })
        .eq("id", incident.id);

      if (error) throw error;

      setIncident({ 
        ...incident, 
        pending_status: selectedStatus,
        pending_status_requested_by: user.id,
        pending_status_requested_at: new Date().toISOString(),
      });
      
      toast({
        title: "Status Change Requested",
        description: `Your request to change status to "${statusConfig[selectedStatus].label}" has been submitted for moderator approval.`,
      });
    } catch (err) {
      console.error("Error requesting status change:", err);
      toast({
        title: "Request Failed",
        description: "Could not submit status change request",
        variant: "destructive",
      });
    } finally {
      setIsRequestingStatus(false);
    }
  };

  // Handler for admins/moderators to approve pending status
  const handleApproveStatusChange = async () => {
    if (!incident || !incident.pending_status || !user) return;

    setIsSaving(true);
    const oldStatus = incident.status;
    const newStatus = incident.pending_status;
    
    try {
      const updateData: Partial<Incident> = {
        status: newStatus,
        pending_status: null,
        pending_status_requested_by: null,
        pending_status_requested_at: null,
      };

      if (["resolved", "closed"].includes(newStatus) && resolution) {
        updateData.resolution = resolution;
      }

      const { error } = await supabase
        .from("incidents")
        .update(updateData)
        .eq("id", incident.id);

      if (error) throw error;

      // Log the status change in history
      const { data: historyEntry, error: historyError } = await supabase
        .from("status_history")
        .insert({
          incident_id: incident.id,
          old_status: oldStatus,
          new_status: newStatus,
          changed_by: user.id,
          notes: `Approved status change request. ${updateData.resolution || ""}`,
        })
        .select()
        .single();

      if (historyError) {
        console.error("Error logging status change:", historyError);
      } else if (historyEntry) {
        const newHistoryEntry: StatusHistoryEntry = {
          ...historyEntry,
          changedByProfile: {
            email: user.email || "",
            full_name: null,
          },
        };
        setStatusHistory([newHistoryEntry, ...statusHistory]);
      }

      setIncident({ ...incident, ...updateData });
      setSelectedStatus(newStatus);
      
      // Send email notification to reporter
      const notificationResult = await sendStatusNotification(oldStatus, newStatus, updateData.resolution);
      
      toast({
        title: "Status Change Approved",
        description: `Status changed to ${statusConfig[newStatus].label}.${notificationResult.sent ? " Email notification sent to reporter." : ""}`,
      });
    } catch (err) {
      console.error("Error approving status change:", err);
      toast({
        title: "Approval Failed",
        description: "Could not approve status change",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Handler for admins/moderators to reject pending status
  const handleRejectStatusChange = async () => {
    if (!incident || !incident.pending_status || !user) return;

    setIsSaving(true);
    
    try {
      const { error } = await supabase
        .from("incidents")
        .update({
          pending_status: null,
          pending_status_requested_by: null,
          pending_status_requested_at: null,
        })
        .eq("id", incident.id);

      if (error) throw error;

      setIncident({ 
        ...incident, 
        pending_status: null,
        pending_status_requested_by: null,
        pending_status_requested_at: null,
      });
      
      toast({
        title: "Request Rejected",
        description: "The status change request has been rejected.",
      });
    } catch (err) {
      console.error("Error rejecting status change:", err);
      toast({
        title: "Rejection Failed",
        description: "Could not reject status change request",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!incident || !selectedStatus || selectedStatus === incident.status || !user) return;

    setIsSaving(true);
    const oldStatus = incident.status;
    
    try {
      const updateData: Partial<Incident> = {
        status: selectedStatus,
      };

      if (["resolved", "closed"].includes(selectedStatus) && resolution) {
        updateData.resolution = resolution;
      }

      const { error } = await supabase
        .from("incidents")
        .update(updateData)
        .eq("id", incident.id);

      if (error) throw error;

      // Log the status change in history
      const { data: historyEntry, error: historyError } = await supabase
        .from("status_history")
        .insert({
          incident_id: incident.id,
          old_status: oldStatus,
          new_status: selectedStatus,
          changed_by: user.id,
          notes: updateData.resolution || null,
        })
        .select()
        .single();

      if (historyError) {
        console.error("Error logging status change:", historyError);
      } else if (historyEntry) {
        // Add to local state with profile info
        const newHistoryEntry: StatusHistoryEntry = {
          ...historyEntry,
          changedByProfile: {
            email: user.email || "",
            full_name: null,
          },
        };
        setStatusHistory([newHistoryEntry, ...statusHistory]);
      }

      setIncident({ ...incident, ...updateData });
      
      // Send email notification to reporter
      const notificationResult = await sendStatusNotification(oldStatus, selectedStatus, updateData.resolution);
      
      if (notificationResult.sent) {
        toast({
          title: "Status Updated",
          description: `Status changed to ${statusConfig[selectedStatus].label}. Email notification sent to reporter.`,
        });
      } else {
        toast({
          title: "Status Updated",
          description: `Status changed to ${statusConfig[selectedStatus].label}. ${notificationResult.reason ? `(No email sent: ${notificationResult.reason})` : ""}`,
        });
      }
    } catch (err) {
      console.error("Error updating status:", err);
      toast({
        title: "Update Failed",
        description: "Could not update incident status",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAssign = async (assigneeId: string) => {
    if (!incident) return;

    setIsAssigning(true);
    try {
      const newAssignee = assigneeId === "unassigned" ? null : assigneeId;
      
      const { error } = await supabase
        .from("incidents")
        .update({ assigned_to: newAssignee })
        .eq("id", incident.id);

      if (error) throw error;

      setIncident({ ...incident, assigned_to: newAssignee });
      setSelectedAssignee(newAssignee || "");
      
      const assigneeName = newAssignee 
        ? teamMembers.find(m => m.user_id === newAssignee)?.profile?.full_name || 
          teamMembers.find(m => m.user_id === newAssignee)?.profile?.email || 
          "team member"
        : null;

      toast({
        title: newAssignee ? "Incident Assigned" : "Assignment Removed",
        description: newAssignee 
          ? `Incident assigned to ${assigneeName}`
          : "Incident is now unassigned",
      });
    } catch (err) {
      console.error("Error assigning incident:", err);
      toast({
        title: "Assignment Failed",
        description: "Could not assign incident",
        variant: "destructive",
      });
    } finally {
      setIsAssigning(false);
    }
  };

  const handleAddNote = async () => {
    if (!incident || !newNote.trim() || !user) return;

    setIsAddingNote(true);
    try {
      const { data, error } = await supabase
        .from("incident_notes")
        .insert({
          incident_id: incident.id,
          user_id: user.id,
          content: newNote.trim(),
          is_internal: true,
        })
        .select()
        .single();

      if (error) throw error;

      setNotes([data, ...notes]);
      setNewNote("");
      toast({
        title: "Note Added",
        description: "Internal note has been added to this incident",
      });
    } catch (err) {
      console.error("Error adding note:", err);
      toast({
        title: "Failed to Add Note",
        description: "Could not add the note. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAddingNote(false);
    }
  };

  const handleSaveCoordinates = async () => {
    if (!incident) return;

    const lat = coordLatitude ? parseFloat(coordLatitude) : null;
    const lng = coordLongitude ? parseFloat(coordLongitude) : null;

    // Validate coordinates
    if (lat !== null && (isNaN(lat) || lat < -90 || lat > 90)) {
      toast({
        title: "Invalid Latitude",
        description: "Latitude must be between -90 and 90",
        variant: "destructive",
      });
      return;
    }
    if (lng !== null && (isNaN(lng) || lng < -180 || lng > 180)) {
      toast({
        title: "Invalid Longitude",
        description: "Longitude must be between -180 and 180",
        variant: "destructive",
      });
      return;
    }

    setIsSavingCoords(true);
    try {
      if (lat !== null && lng !== null) {
        // Insert a new location row; trigger keeps incidents.lat/lng cache in sync
        const { error } = await supabase
          .from("incident_locations")
          .insert({
            incident_id: incident.id,
            latitude: lat,
            longitude: lng,
            source: "admin_edit",
            captured_by: user?.id || null,
          });
        if (error) throw error;
      } else {
        // Clearing coordinates: update the cached columns directly
        const { error } = await supabase
          .from("incidents")
          .update({ latitude: null, longitude: null })
          .eq("id", incident.id);
        if (error) throw error;
      }

      setIncident({ ...incident, latitude: lat, longitude: lng });
      setEditingCoords(false);
      toast({
        title: "Location Updated",
        description: lat && lng 
          ? "GPS coordinates have been saved" 
          : "GPS coordinates have been removed",
      });
    } catch (err) {
      console.error("Error saving coordinates:", err);
      toast({
        title: "Update Failed",
        description: "Could not update location coordinates",
        variant: "destructive",
      });
    } finally {
      setIsSavingCoords(false);
    }
  };

  const handleDeleteIncident = async () => {
    if (!incident || !canDelete) return;
    
    setIsDeleting(true);
    try {
      // Delete associated evidence files from storage first
      if (incident.evidence_files && incident.evidence_files.length > 0) {
        const { error: storageError } = await supabase.storage
          .from("evidence")
          .remove(incident.evidence_files);
        
        if (storageError) {
          console.error("Error deleting evidence files:", storageError);
          // Continue with incident deletion even if storage cleanup fails
        }
      }
      
      // Delete the incident
      const { error } = await supabase
        .from("incidents")
        .delete()
        .eq("id", incident.id);
      
      if (error) throw error;
      
      toast({
        title: "Incident Deleted",
        description: `Incident ${incident.tracking_code} has been permanently deleted.`,
      });
      
      navigate("/admin/incidents");
    } catch (err) {
      console.error("Error deleting incident:", err);
      toast({
        title: "Delete Failed",
        description: "Could not delete the incident. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportPDF = () => {
    if (!incident) return;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast({
        title: "Export Failed",
        description: "Please allow popups to export the PDF.",
        variant: "destructive",
      });
      return;
    }
    
    const priorityLabel = incident.priority 
      ? incident.priority.charAt(0).toUpperCase() + incident.priority.slice(1)
      : "Not set";
    
    const statusLabel = statusConfig[incident.status].label;
    const typeLabel = incidentTypeLabels[incident.incident_type] || incident.incident_type;
    
    // Format date/time
    const incidentDateTime = incident.incident_date 
      ? format(new Date(incident.incident_date), "MMMM d, yyyy") + 
        (incident.incident_time ? ` at ${incident.incident_time}` : "")
      : "Not specified";
    
    // Custom responses HTML
    const customResponsesFiltered = visibleCustomResponses;
    let customResponsesHtml = "";
    if (customResponsesFiltered.length > 0) {
      customResponsesHtml = `
        <div class="section">
          <h2>Custom Field Responses</h2>
          ${customResponsesFiltered.map(response => {
            const displayValue = formatResponseValue(response.value) || "-";
            return `<p><strong>${response.field.label}:</strong> ${displayValue}</p>`;
          }).join("")}
        </div>
      `;
    }
    
    // Reporter info HTML - Only include for roles that can view PII
    let reporterHtml = "";
    if (canViewReporterPII && !incident.is_anonymous) {
      const reporterFields = [];
      if (incident.reporter_name) reporterFields.push(`<p><strong>Name:</strong> ${incident.reporter_name}</p>`);
      if (incident.reporter_phone) reporterFields.push(`<p><strong>Phone:</strong> ${incident.reporter_phone}</p>`);
      if (incident.reporter_email) reporterFields.push(`<p><strong>Email:</strong> ${incident.reporter_email}</p>`);
      
      if (reporterFields.length > 0) {
        reporterHtml = `
          <div class="section">
            <h2>Reporter Information</h2>
            ${reporterFields.join("")}
          </div>
        `;
      }
    } else if (incident.is_anonymous) {
      reporterHtml = `
        <div class="section">
          <h2>Reporter Information</h2>
          <p><em>Anonymous submission</em></p>
        </div>
      `;
    } else if (!canViewReporterPII) {
      reporterHtml = `
        <div class="section">
          <h2>Reporter Information</h2>
          <p><em>Access restricted</em></p>
        </div>
      `;
    }
    
    // Evidence files HTML
    let evidenceHtml = "";
    if (evidenceFiles.length > 0) {
      evidenceHtml = `
        <div class="section">
          <h2>Evidence Files (${evidenceFiles.length})</h2>
          <ul>
            ${evidenceFiles.map(file => `<li>${file.path.split("/").pop()}</li>`).join("")}
          </ul>
          <div class="evidence-images">
            ${evidenceFiles.filter(f => f.isImage).map(file => 
              `<img src="${file.url}" alt="Evidence" class="evidence-img" />`
            ).join("")}
          </div>
        </div>
      `;
    }
    
    // Status history HTML
    let historyHtml = "";
    if (statusHistory.length > 0) {
      historyHtml = `
        <div class="section">
          <h2>Status History</h2>
          ${statusHistory.map(entry => `
            <div class="history-entry">
              <p>
                <strong>${statusConfig[entry.old_status].label}</strong> → 
                <strong>${statusConfig[entry.new_status].label}</strong>
              </p>
              <p class="meta">
                by ${entry.changedByProfile?.full_name || entry.changedByProfile?.email || "Unknown"} • 
                ${format(new Date(entry.created_at), "MMM d, yyyy 'at' h:mm a")}
              </p>
              ${entry.notes ? `<p class="notes">"${entry.notes}"</p>` : ""}
            </div>
          `).join("")}
        </div>
      `;
    }
    
    // Notes HTML
    let notesHtml = "";
    if (notes.length > 0) {
      notesHtml = `
        <div class="section">
          <h2>Internal Notes</h2>
          ${notes.map(note => `
            <div class="note">
              <p>${note.content}</p>
              <p class="meta">${format(new Date(note.created_at), "MMM d, yyyy 'at' h:mm a")}</p>
            </div>
          `).join("")}
        </div>
      `;
    }
    
    // Assignee info
    const assigneeName = incident.assigned_to 
      ? teamMembers.find(m => m.user_id === incident.assigned_to)?.profile?.full_name ||
        teamMembers.find(m => m.user_id === incident.assigned_to)?.profile?.email ||
        "Team member"
      : "Unassigned";
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Incident Report - ${incident.tracking_code}</title>
          <style>
            * { box-sizing: border-box; }
            body { 
              font-family: system-ui, -apple-system, sans-serif;
              max-width: 800px;
              margin: 0 auto;
              padding: 40px 20px;
              color: #1a1a1a;
              line-height: 1.6;
            }
            .header {
              border-bottom: 3px solid #1a1a1a;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .logo {
              max-height: 60px;
              max-width: 220px;
              object-fit: contain;
              margin-bottom: 16px;
              display: block;
            }
            .logo-text {
              font-size: 20px;
              font-weight: 700;
              margin-bottom: 12px;
              color: #1a1a1a;
            }
            .header h1 {
              margin: 0 0 10px 0;
              font-size: 28px;
            }
            .tracking-code {
              font-family: monospace;
              font-size: 20px;
              font-weight: bold;
              color: #333;
            }
            .status-badge {
              display: inline-block;
              padding: 4px 12px;
              border-radius: 20px;
              font-size: 14px;
              font-weight: 500;
              background: #e5e5e5;
              margin-left: 10px;
            }
            .meta-info {
              color: #666;
              font-size: 14px;
              margin-top: 10px;
            }
            .section {
              margin-bottom: 30px;
              page-break-inside: avoid;
            }
            .section h2 {
              font-size: 18px;
              border-bottom: 1px solid #ddd;
              padding-bottom: 8px;
              margin-bottom: 15px;
              color: #333;
            }
            .section p {
              margin: 8px 0;
            }
            .grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 15px;
            }
            .grid-item strong {
              display: block;
              font-size: 12px;
              color: #666;
              text-transform: uppercase;
              margin-bottom: 4px;
            }
            .description {
              white-space: pre-wrap;
              background: #f5f5f5;
              padding: 15px;
              border-radius: 8px;
            }
            .evidence-images {
              margin-top: 15px;
            }
            .evidence-img {
              max-width: 200px;
              max-height: 150px;
              margin: 5px 5px 5px 0;
              border: 1px solid #ddd;
              border-radius: 4px;
            }
            .history-entry, .note {
              background: #f9f9f9;
              padding: 12px;
              border-radius: 6px;
              margin-bottom: 10px;
            }
            .history-entry p, .note p {
              margin: 4px 0;
            }
            .meta {
              font-size: 12px;
              color: #666;
            }
            .notes {
              font-style: italic;
              color: #555;
            }
            ul {
              margin: 0;
              padding-left: 20px;
            }
            @media print {
              body { padding: 20px; }
              .section { page-break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            ${
              headerSettings?.logo_url
                ? `<img src="${headerSettings.logo_url}" alt="${headerSettings?.logo_text || "Logo"}" class="logo" />`
                : `<div class="logo-text">${headerSettings?.logo_text || "Doorasho Kaab"}</div>`
            }
            <h1>INCIDENT REPORT</h1>
            <div>
              <span class="tracking-code">${incident.tracking_code}</span>
              <span class="status-badge">${statusLabel}</span>
            </div>
            <p class="meta-info">
              Generated: ${format(new Date(), "MMMM d, yyyy 'at' h:mm a")}
            </p>
          </div>
          
          <div class="section">
            <h2>Incident Details</h2>
            <div class="grid">
              <div class="grid-item">
                <strong>Type</strong>
                ${typeLabel}
              </div>
              <div class="grid-item">
                <strong>Priority</strong>
                ${priorityLabel}
              </div>
              <div class="grid-item">
                <strong>Federal State/Region</strong>
                ${formatDisplayText(incident.region) || "Not specified"}
              </div>
              <div class="grid-item">
                <strong>Region</strong>
                ${resolvedRegionValue}
              </div>
              <div class="grid-item">
                <strong>City</strong>
                ${formatDisplayText(incident.city) || "Not specified"}
              </div>
              <div class="grid-item">
                <strong>Location</strong>
                ${incident.location}
              </div>
              <div class="grid-item">
                <strong>Date/Time</strong>
                ${incidentDateTime}
              </div>
              ${incident.latitude && incident.longitude ? `
                <div class="grid-item">
                  <strong>GPS Coordinates</strong>
                  ${Number(incident.latitude).toFixed(6)}, ${Number(incident.longitude).toFixed(6)}
                </div>
              ` : ""}
            </div>
          </div>
          
          <div class="section">
            <h2>Description</h2>
            <div class="description">${incident.description}</div>
          </div>
          
          ${reporterHtml}
          ${customResponsesHtml}
          ${evidenceHtml}
          
          <div class="section">
            <h2>Case Management</h2>
            <p><strong>Assigned To:</strong> ${assigneeName}</p>
            ${incident.resolution ? `<p><strong>Resolution:</strong> ${incident.resolution}</p>` : ""}
            <p><strong>Created:</strong> ${format(new Date(incident.created_at), "MMMM d, yyyy 'at' h:mm a")}</p>
            <p><strong>Last Updated:</strong> ${format(new Date(incident.updated_at), "MMMM d, yyyy 'at' h:mm a")}</p>
          </div>
          
          ${historyHtml}
          ${notesHtml}
        </body>
      </html>
    `;
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="p-6 lg:p-8">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
            <Skeleton className="h-96 w-full" />
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!incident) {
    return (
      <AdminLayout>
        <div className="p-6 lg:p-8 text-center">
          <p className="text-muted-foreground">Incident not found</p>
        </div>
      </AdminLayout>
    );
  }

  const canEdit = isAdmin || isModerator;
  const canRequestStatusChange = isViewer && incident.assigned_to === user?.id;
  const canApproveStatusChange = isAdmin || isModerator;
  const canDelete = isAdmin; // Only admins can delete

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-foreground font-mono">
                {incident.tracking_code}
              </h1>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  statusConfig[incident.status].color
                }`}
              >
                {statusConfig[incident.status].label}
              </span>
            </div>
            <p className="text-muted-foreground text-sm mt-1">{incident.title}</p>
          </div>
          
          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleExportPDF} className="gap-2">
              <FileDown className="h-4 w-4" />
              <span className="hidden sm:inline">Export PDF</span>
            </Button>
            
            {canDelete && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm" className="gap-2" disabled={isDeleting}>
                    {isDeleting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                    <span className="hidden sm:inline">Delete</span>
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Incident?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete incident{" "}
                      <strong className="font-mono">{incident.tracking_code}</strong> and all 
                      associated evidence files and notes.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteIncident}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Incident Details */}
            <div className="card-elevated p-6">
              <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Incident Details
              </h2>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Type</p>
                  <p className="text-sm font-medium text-foreground">
                    {incidentTypeLabels[incident.incident_type]}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Federal State/Region</p>
                  <p className="text-sm font-medium text-foreground">
                    {incident.region ? toTitleCase(incident.region.replace(/_/g, " ")) : "Not specified"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Region</p>
                  <p className="text-sm font-medium text-foreground">{resolvedRegionValue}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">City</p>
                  <p className="text-sm font-medium text-foreground">
                    {incident.city ? toTitleCase(incident.city) : "Not specified"}
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Location</p>
                    <p className="text-sm font-medium text-foreground">{incident.location}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Incident Date</p>
                    <p className="text-sm font-medium text-foreground">
                      {incident.incident_date
                        ? format(new Date(incident.incident_date), "MMMM d, yyyy")
                        : "Not specified"}
                      {incident.incident_time && ` at ${incident.incident_time}`}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-2">Description</p>
                <p className="text-sm text-foreground whitespace-pre-wrap">
                  {toTitleCase(incident.description)}
                </p>
              </div>
            </div>

            {/* Reporter Info - Only show for roles that can view PII */}
            {canViewReporterPII && !incident.is_anonymous && (
              <div className="card-elevated p-6">
                <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  Reporter Information
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {incident.reporter_name && (
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{incident.reporter_name}</span>
                    </div>
                  )}
                  {incident.reporter_phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{incident.reporter_phone}</span>
                    </div>
                  )}
                  {incident.reporter_email && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{incident.reporter_email}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Anonymous indicator for viewers/supervision */}
            {!canViewReporterPII && incident.is_anonymous && (
              <div className="card-elevated p-6">
                <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  Reporter Information
                </h2>
                <p className="text-sm text-muted-foreground italic">Anonymous submission</p>
              </div>
            )}

            {/* Custom Form Responses */}
            {visibleCustomResponses.length > 0 && (
              <div className="card-elevated p-6">
                <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-primary" />
                  Custom Field Responses
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {visibleCustomResponses.map((response) => {
                    const fieldLabel = response.field.label;
                    const displayValue = formatResponseValue(response.value) || "-";

                    return (
                      <div key={response.id}>
                        <p className="text-xs text-muted-foreground mb-1">{fieldLabel}</p>
                        <p className="text-sm font-medium text-foreground">{displayValue}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Evidence Files */}
            {evidenceFiles.length > 0 && (
              <div className="card-elevated p-6">
                <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <ImageIcon className="h-5 w-5 text-primary" />
                  Evidence Files ({evidenceFiles.length})
                </h2>
                <div className="rounded-lg border border-border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-16">#</TableHead>
                        <TableHead className="w-24">Preview</TableHead>
                        <TableHead>File Name</TableHead>
                        <TableHead className="w-24">Type</TableHead>
                        <TableHead className="w-32 text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {evidenceFiles.map((file, index) => {
                        const fileName = file.path.split("/").pop() || file.path;
                        const ext = (fileName.split(".").pop() || "").toUpperCase();
                        return (
                          <TableRow key={index}>
                            <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                            <TableCell>
                              {file.isImage ? (
                                <img
                                  src={file.url}
                                  alt={`Evidence ${index + 1}`}
                                  className="w-16 h-12 object-cover rounded border border-border"
                                />
                              ) : (
                                <div className="w-16 h-12 flex items-center justify-center bg-muted rounded border border-border">
                                  <Film className="h-5 w-5 text-muted-foreground" />
                                </div>
                              )}
                            </TableCell>
                            <TableCell className="font-mono text-xs break-all">{fileName}</TableCell>
                            <TableCell>
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-muted text-muted-foreground">
                                {ext || (file.isImage ? "IMG" : "FILE")}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <a
                                href={file.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                Open
                              </a>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {/* Internal Notes */}
            <div className="card-elevated p-6">
              <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                Internal Notes
              </h2>

              {/* Add Note */}
              {canEdit && (
                <div className="mb-4">
                  <Textarea
                    placeholder="Add an internal note..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    rows={3}
                    className="mb-2"
                  />
                  <Button
                    size="sm"
                    onClick={handleAddNote}
                    disabled={!newNote.trim() || isAddingNote}
                  >
                    {isAddingNote ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4 mr-2" />
                    )}
                    Add Note
                  </Button>
                </div>
              )}

              {/* Notes List */}
              {notes.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No internal notes yet
                </p>
              ) : (
                <div className="space-y-3">
                  {notes.map((note) => (
                    <div
                      key={note.id}
                      className="p-3 rounded-lg bg-muted/50 border border-border"
                    >
                      <p className="text-sm text-foreground whitespace-pre-wrap">
                        {note.content}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {format(new Date(note.created_at), "MMM d, yyyy 'at' h:mm a")}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar - Status & Assignment */}
          <div className="space-y-6">
            {/* Assignment Card */}
            <div className="card-elevated p-6">
              <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-primary" />
                Assignment
              </h2>

              <div className="space-y-3">
                <Select
                  value={selectedAssignee || "unassigned"}
                  onValueChange={handleAssign}
                  disabled={!canEdit || isAssigning}
                >
                  <SelectTrigger className="w-full bg-background">
                    {isAssigning ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Assigning...</span>
                      </div>
                    ) : (
                      <SelectValue placeholder="Unassigned" />
                    )}
                  </SelectTrigger>
                  <SelectContent className="bg-background z-50">
                    <SelectItem value="unassigned">
                      <span className="text-muted-foreground">Unassigned</span>
                    </SelectItem>
                    {[...teamMembers]
                      .sort((a, b) => {
                        const incidentRegion = incident.region;
                        const aMatch = incidentRegion && a.pollingStation?.federal_state === incidentRegion ? 1 : 0;
                        const bMatch = incidentRegion && b.pollingStation?.federal_state === incidentRegion ? 1 : 0;
                        return bMatch - aMatch;
                      })
                      .map((member) => {
                        const stationLabel = member.pollingStation
                          ? `${member.pollingStation.name}${
                              member.pollingStation.federal_state
                                ? ` · ${
                                    SOMALI_REGION_CONFIG[member.pollingStation.federal_state]?.label ||
                                    member.pollingStation.federal_state
                                  }`
                                : ""
                            }`
                          : "No station assigned";
                        return (
                          <SelectItem key={member.user_id} value={member.user_id}>
                            <div className="flex flex-col items-start gap-0.5 py-0.5">
                              <div className="flex items-center gap-2">
                                <span>
                                  {member.profile?.full_name || member.profile?.email || "Unknown"}
                                </span>
                                <span className="text-xs text-muted-foreground capitalize">
                                  ({member.role})
                                </span>
                              </div>
                              <span className="text-xs text-muted-foreground">{stationLabel}</span>
                            </div>
                          </SelectItem>
                        );
                      })}
                  </SelectContent>
                </Select>

                {incident.assigned_to && (
                  <p className="text-xs text-muted-foreground">
                    Assigned to{" "}
                    {teamMembers.find((m) => m.user_id === incident.assigned_to)?.profile?.full_name ||
                      teamMembers.find((m) => m.user_id === incident.assigned_to)?.profile?.email ||
                      "team member"}
                  </p>
                )}

                {canEdit && teamMembers.length === 0 && isModerator && (
                  <p className="text-xs text-muted-foreground">
                    You haven't created any team members yet. Add viewers from the Team page to assign incidents.
                  </p>
                )}
              </div>
            </div>

            {/* Location Coordinates Card */}
            <div className="card-elevated p-6">
              <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <MapPinned className="h-5 w-5 text-primary" />
                GPS Coordinates
              </h2>

              {editingCoords ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Latitude</label>
                    <Input
                      type="number"
                      step="any"
                      placeholder="e.g., 2.0469"
                      value={coordLatitude}
                      onChange={(e) => setCoordLatitude(e.target.value)}
                      className="text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Longitude</label>
                    <Input
                      type="number"
                      step="any"
                      placeholder="e.g., 45.3182"
                      value={coordLongitude}
                      onChange={(e) => setCoordLongitude(e.target.value)}
                      className="text-sm"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={handleSaveCoordinates}
                      disabled={isSavingCoords}
                      className="flex-1"
                    >
                      {isSavingCoords ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Save"
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingCoords(false);
                        setCoordLatitude(incident.latitude?.toString() || "");
                        setCoordLongitude(incident.longitude?.toString() || "");
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-lg border border-border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-32">Field</TableHead>
                          <TableHead>Value</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium">Latitude</TableCell>
                          <TableCell className="font-mono text-xs">
                            {incident.latitude != null ? Number(incident.latitude).toFixed(6) : <span className="text-muted-foreground">—</span>}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Longitude</TableCell>
                          <TableCell className="font-mono text-xs">
                            {incident.longitude != null ? Number(incident.longitude).toFixed(6) : <span className="text-muted-foreground">—</span>}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Status</TableCell>
                          <TableCell>
                            {incident.latitude && incident.longitude ? (
                              <span className="inline-flex items-center gap-1 text-success text-xs font-medium">
                                <Navigation className="h-3.5 w-3.5" /> Available
                              </span>
                            ) : (
                              <span className="text-muted-foreground text-xs">Not set</span>
                            )}
                          </TableCell>
                        </TableRow>
                        {incident.latitude && incident.longitude && (
                          <TableRow>
                            <TableCell className="font-medium">Map</TableCell>
                            <TableCell>
                              <a
                                href={`https://www.google.com/maps?q=${incident.latitude},${incident.longitude}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                View on Google Maps
                              </a>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                  {canEdit && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingCoords(true)}
                      className="w-full gap-2"
                    >
                      <MapPinned className="h-4 w-4" />
                      {incident.latitude ? "Edit Coordinates" : "Add Coordinates"}
                    </Button>
                  )}
                </div>
              )}
            </div>

            {/* Status Card */}
            <div className="card-elevated p-6 sticky top-6">
              <h2 className="font-semibold text-foreground mb-4">
                {canRequestStatusChange ? "Request Status Change" : "Update Status"}
              </h2>

              {/* Pending Status Alert for Admins/Moderators */}
              {canApproveStatusChange && incident.pending_status && (
                <div className="mb-4 p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                  <div className="flex items-start gap-3">
                    <div className="shrink-0 w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-800 flex items-center justify-center">
                      <History className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-amber-900 dark:text-amber-100 text-sm">
                        Pending Status Change
                      </p>
                      <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                        A viewer has requested to change status from{" "}
                        <span className="font-medium">{statusConfig[incident.status].label}</span>
                        {" "}to{" "}
                        <span className="font-medium">{statusConfig[incident.pending_status].label}</span>
                      </p>
                      {incident.pending_status_requested_at && (
                        <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                          Requested on {format(new Date(incident.pending_status_requested_at), "MMM d, yyyy 'at' h:mm a")}
                        </p>
                      )}
                      <div className="flex gap-2 mt-3">
                        <Button
                          size="sm"
                          onClick={handleApproveStatusChange}
                          disabled={isSaving}
                          className="bg-green-600 hover:bg-green-700 text-white"
                        >
                          {isSaving ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleRejectStatusChange}
                          disabled={isSaving}
                          className="border-amber-300 text-amber-700 hover:bg-amber-100 dark:border-amber-700 dark:text-amber-300 dark:hover:bg-amber-900"
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Viewer's pending request notice */}
              {canRequestStatusChange && incident.pending_status && (
                <div className="mb-4 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Your request to change status to{" "}
                    <span className="font-medium">{statusConfig[incident.pending_status].label}</span>
                    {" "}is pending moderator approval.
                  </p>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">
                    Status
                  </label>
                  <Select
                    value={selectedStatus}
                    onValueChange={(v) => setSelectedStatus(v as IncidentStatus)}
                    disabled={!canEdit && !canRequestStatusChange}
                  >
                    <SelectTrigger className="w-full bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-background z-50">
                      {Object.entries(statusConfig).map(([value, { label }]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {["resolved", "closed"].includes(selectedStatus) && (
                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">
                      Resolution Summary
                    </label>
                    <Textarea
                      placeholder="Describe how this case was resolved..."
                      value={resolution}
                      onChange={(e) => setResolution(e.target.value)}
                      rows={4}
                      disabled={!canEdit && !canRequestStatusChange}
                    />
                  </div>
                )}

                {/* Admin/Moderator direct update button */}
                {canEdit && (
                  <Button
                    className="w-full"
                    onClick={handleUpdateStatus}
                    disabled={isSaving || selectedStatus === incident.status}
                  >
                    {isSaving ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : null}
                    Save Changes
                  </Button>
                )}

                {/* Viewer request button */}
                {canRequestStatusChange && !incident.pending_status && (
                  <Button
                    className="w-full"
                    variant="secondary"
                    onClick={handleRequestStatusChange}
                    disabled={isRequestingStatus || selectedStatus === incident.status}
                  >
                    {isRequestingStatus ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : null}
                    Request Status Change
                  </Button>
                )}

                {canRequestStatusChange && (
                  <p className="text-xs text-muted-foreground text-center">
                    Status changes require moderator approval
                  </p>
                )}
              </div>

              {/* Timestamps */}
              <div className="mt-6 pt-6 border-t border-border space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Created</span>
                  <span className="text-foreground">
                    {format(new Date(incident.created_at), "MMM d, yyyy")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Last Updated</span>
                  <span className="text-foreground">
                    {format(new Date(incident.updated_at), "MMM d, yyyy")}
                  </span>
                </div>
              </div>
            </div>

            {/* Status History */}
            {statusHistory.length > 0 && (
              <div className="card-elevated p-6">
                <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <History className="h-5 w-5 text-primary" />
                  Status History
                </h2>
                <div className="space-y-3">
                  {statusHistory.map((entry) => (
                    <div
                      key={entry.id}
                      className="relative pl-4 border-l-2 border-border pb-3 last:pb-0"
                    >
                      <div className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-primary" />
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium ${
                            statusConfig[entry.old_status].color
                          }`}
                        >
                          {statusConfig[entry.old_status].label}
                        </span>
                        <ArrowRight className="h-3 w-3 text-muted-foreground" />
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium ${
                            statusConfig[entry.new_status].color
                          }`}
                        >
                          {statusConfig[entry.new_status].label}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        by {entry.changedByProfile?.full_name || entry.changedByProfile?.email || "Unknown"} •{" "}
                        {format(new Date(entry.created_at), "MMM d, yyyy 'at' h:mm a")}
                      </p>
                      {entry.notes && (
                        <p className="text-xs text-foreground mt-1 italic">
                          "{entry.notes}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
