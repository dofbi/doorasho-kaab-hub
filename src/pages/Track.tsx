import { useState, useEffect } from "react";
import { 
  Search, 
  Clock,
  CheckCircle2,
  AlertCircle,
  User,
  FileText,
  Loader2,
  MapPin,
  Calendar as CalendarIcon,
  ImageIcon,
  Film,
  ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Layout } from "@/components/layout/Layout";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTrackPageSettings } from "@/hooks/useSiteSettings";
import { useSystemPageSections, SYSTEM_PAGE_SLUGS } from "@/hooks/useSystemPageSections";
import { SectionRenderer } from "@/components/sections";
import { HeroSection } from "@/components/shared/HeroSection";
import type { Tables } from "@/integrations/supabase/types";

type IncidentStatus = Tables<"incidents">["status"];

const toTitleCase = (str: string | null | undefined): string => {
  if (!str) return "";
  return str.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
};

type PublicIncident = {
  id: string;
  tracking_code: string;
  incident_type: Tables<"incidents">["incident_type"];
  title: string;
  description: string;
  location: string;
  city: string | null;
  district: string | null;
  region: string | null;
  priority: string | null;
  latitude: number | null;
  longitude: number | null;
  incident_date: string | null;
  incident_time: string | null;
  status: IncidentStatus;
  resolution: string | null;
  evidence_files: string[] | null;
  is_anonymous: boolean | null;
  created_at: string;
  updated_at: string;
};

type EvidenceFile = {
  path: string;
  url: string;
  isImage: boolean;
};

type CustomResponse = {
  response_id: string;
  field_id: string;
  label: string;
  label_so: string | null;
  field_type: string;
  sort_order: number | null;
  options: unknown;
  value: unknown;
};

type StatusHistoryEntry = {
  id: string;
  old_status: IncidentStatus;
  new_status: IncidentStatus;
  created_at: string;
};

type LocationEntry = {
  id: string;
  latitude: number;
  longitude: number;
  source: string | null;
  created_at: string;
};

type EvidenceEntry = {
  id: string;
  file_path: string;
  file_name: string | null;
  file_type: string | null;
  created_at: string;
};

import {
  INCIDENT_STATUS_CONFIG,
  INCIDENT_TYPE_LABELS as incidentTypeLabels,
} from "@/lib/incidentBadges";

const statusIcons: Record<IncidentStatus, typeof FileText> = {
  submitted: FileText,
  verified: CheckCircle2,
  assigned: User,
  investigating: Search,
  resolved: CheckCircle2,
  closed: CheckCircle2,
};

const statusConfig: Record<IncidentStatus, { label: string; color: string; icon: typeof FileText; step: number }> = {
  submitted: { ...INCIDENT_STATUS_CONFIG.submitted, icon: statusIcons.submitted, step: 1 },
  verified: { ...INCIDENT_STATUS_CONFIG.verified, icon: statusIcons.verified, step: 2 },
  assigned: { ...INCIDENT_STATUS_CONFIG.assigned, icon: statusIcons.assigned, step: 3 },
  investigating: { ...INCIDENT_STATUS_CONFIG.investigating, icon: statusIcons.investigating, step: 4 },
  resolved: { ...INCIDENT_STATUS_CONFIG.resolved, icon: statusIcons.resolved, step: 5 },
  closed: { ...INCIDENT_STATUS_CONFIG.closed, icon: statusIcons.closed, step: 6 },
};

const statusSteps: IncidentStatus[] = ["submitted", "verified", "assigned", "investigating", "resolved", "closed"];

export default function Track() {
  const { language } = useLanguage();
  const { data: pageSettings } = useTrackPageSettings();
  const { data: additionalSections = [] } = useSystemPageSections(SYSTEM_PAGE_SLUGS.track);
  const [trackingCode, setTrackingCode] = useState("");
  const [incident, setIncident] = useState<PublicIncident | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [evidenceFiles, setEvidenceFiles] = useState<EvidenceFile[]>([]);
  const [evidenceEntries, setEvidenceEntries] = useState<EvidenceEntry[]>([]);
  const [loadingEvidence, setLoadingEvidence] = useState(false);
  const [refetchNonce, setRefetchNonce] = useState(0);
  const [customResponses, setCustomResponses] = useState<CustomResponse[]>([]);
  const [statusHistory, setStatusHistory] = useState<StatusHistoryEntry[]>([]);
  const [locationEntries, setLocationEntries] = useState<LocationEntry[]>([]);

  // Get localized text helper
  const getText = (en: string | undefined, so: string | undefined) => {
    return language === "so" && so ? so : en || "";
  };

  const hero = pageSettings?.hero;

  useEffect(() => {
    const loadEvidenceFiles = async () => {
      if (!incident) {
        setEvidenceFiles([]);
        setEvidenceEntries([]);
        return;
      }

      setLoadingEvidence(true);
      try {
        // Pull entries from the public view so we get metadata (file_name,
        // file_type, created_at) accessible by tracking code.
        let entries: EvidenceEntry[] = [];
        const client = supabase as unknown as {
          from: (table: string) => {
            select: (cols: string) => {
              eq: (col: string, val: string) => {
                order: (col: string, opts?: { ascending?: boolean }) => Promise<{ data: unknown }>;
              };
            };
          };
        };
        const { data: rows } = await client
          .from("incident_evidence_files_public")
          .select("id, file_path, file_name, file_type, created_at")
          .eq("tracking_code", incident.tracking_code)
          .order("created_at", { ascending: true });

        if (Array.isArray(rows) && rows.length > 0) {
          entries = rows as EvidenceEntry[];
        } else if (incident.evidence_files && incident.evidence_files.length > 0) {
          entries = incident.evidence_files.map((p, i) => ({
            id: `${incident.id}-${i}`,
            file_path: p,
            file_name: p.split("/").pop() || null,
            file_type: null,
            created_at: incident.created_at,
          }));
        }

        setEvidenceEntries(entries);

        if (entries.length === 0) {
          setEvidenceFiles([]);
          return;
        }

        const files: EvidenceFile[] = [];
        for (const entry of entries) {
          const ext = entry.file_path.split('.').pop()?.toLowerCase().split('?')[0] || '';
          const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext);

          // If file_path is already an absolute URL, use it directly.
          if (/^https?:\/\//i.test(entry.file_path)) {
            files.push({ path: entry.file_path, url: entry.file_path, isImage });
            continue;
          }

          const response = await fetch(
            `https://xclymrsgvnenmdndratd.supabase.co/functions/v1/get-evidence-url?t=${Date.now()}`,
            {
              method: 'POST',
              cache: 'no-store',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                trackingCode: incident.tracking_code,
                filePath: entry.file_path,
              }),
            }
          );

          if (response.ok) {
            const data = await response.json();
            if (data.signedUrl) {
              files.push({ path: entry.file_path, url: data.signedUrl, isImage });
            }
          }
        }

        setEvidenceFiles(files);
      } catch (err) {
        console.error('Error loading evidence files:', err);
        setEvidenceFiles([]);
        setEvidenceEntries([]);
      } finally {
        setLoadingEvidence(false);
      }
    };

    loadEvidenceFiles();
  }, [incident?.id, incident?.updated_at, refetchNonce]);

  useEffect(() => {
    const loadExtras = async () => {
      if (!incident) {
        setCustomResponses([]);
        setStatusHistory([]);
        setLocationEntries([]);
        return;
      }
      const client = supabase as unknown as {
        from: (table: string) => {
          select: (cols: string) => {
            eq: (col: string, val: string) => {
              order: (col: string, opts?: { ascending?: boolean }) => Promise<{ data: unknown }>;
            };
          };
        };
      };
      try {
        const [respRes, histRes, locRes] = await Promise.all([
          client
            .from("incident_form_responses_public")
            .select("response_id, field_id, label, label_so, field_type, sort_order, options, value")
            .eq("tracking_code", incident.tracking_code)
            .order("sort_order", { ascending: true }),
          client
            .from("status_history_public")
            .select("id, old_status, new_status, created_at")
            .eq("tracking_code", incident.tracking_code)
            .order("created_at", { ascending: true }),
          client
            .from("incident_locations_public")
            .select("id, latitude, longitude, source, created_at")
            .eq("tracking_code", incident.tracking_code)
            .order("created_at", { ascending: true }),
        ]);
        setCustomResponses((respRes.data as CustomResponse[]) || []);
        setStatusHistory((histRes.data as StatusHistoryEntry[]) || []);
        setLocationEntries((locRes.data as LocationEntry[]) || []);
      } catch (err) {
        console.error("Error loading extras:", err);
        setCustomResponses([]);
        setStatusHistory([]);
        setLocationEntries([]);
      }
    };
    loadExtras();
  }, [incident?.id, incident?.updated_at, refetchNonce]);

  const handleSearch = async () => {
    const code = trackingCode.trim().toUpperCase();
    
    if (!code) {
      setError("Please enter a tracking code");
      return;
    }

    if (!code.startsWith("DK-")) {
      setError("Invalid tracking code format. Codes start with 'DK-'");
      return;
    }

    setIsSearching(true);
    setError(null);
    setHasSearched(true);
    // Wipe stale evidence so a previous code's files never linger on screen
    setEvidenceFiles([]);
    setIncident(null);

    try {
      const { data, error: queryError } = await supabase
        .from("incidents_public")
        .select("*")
        .eq("tracking_code", code)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (queryError) throw queryError;

      if (data) {
        setIncident(data);
        // Force evidence effect to re-run even if id/updated_at are unchanged
        setRefetchNonce((n) => n + 1);
      } else {
        setError("No case found with this tracking code. Please check and try again.");
        setIncident(null);
      }
    } catch (err) {
      console.error("Error fetching incident:", err);
      setError("An error occurred while searching. Please try again.");
      setIncident(null);
    } finally {
      setIsSearching(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";
    try {
      return format(new Date(dateString), "MMMM d, yyyy");
    } catch {
      return dateString;
    }
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return "N/A";
    try {
      return format(new Date(dateString), "MMMM d, yyyy 'at' h:mm a");
    } catch {
      return dateString;
    }
  };

  const getCurrentStepIndex = (status: IncidentStatus) => {
    return statusSteps.indexOf(status);
  };

  const StatusIcon = incident ? statusConfig[incident.status].icon : null;

  const priorityColor: Record<string, string> = {
    low: "bg-muted text-muted-foreground",
    medium: "bg-info/10 text-info",
    high: "bg-warning/10 text-warning",
    urgent: "bg-destructive/10 text-destructive",
  };

  const formatResponseValue = (resp: CustomResponse): string => {
    const v = resp.value as unknown;
    if (v === null || v === undefined || v === "") return "—";
    if (Array.isArray(v)) return v.map(String).join(", ");
    if (typeof v === "boolean") return v ? "Yes" : "No";
    if (typeof v === "object") {
      try { return JSON.stringify(v); } catch { return String(v); }
    }
    if (resp.field_type === "date" && typeof v === "string") return formatDate(v);
    return String(v);
  };


  return (
    <Layout>
      {/* Hero */}
      <HeroSection hero={hero}>
          <h1 className="text-3xl lg:text-4xl font-bold">{getText(hero?.title, hero?.title_so) || "Track Your Case"}</h1>
          <p className="mt-2 text-white/90 max-w-2xl">
            {getText(hero?.subtitle, hero?.subtitle_so) || "Enter your tracking code to view the status and updates on your submitted report."}
          </p>
      </HeroSection>

      {/* Search */}
      <section className="container-app py-8 lg:py-12">
        <div className="max-w-xl mx-auto">
          <div className="card-elevated p-6">
            <label className="block text-sm font-medium text-foreground mb-2">
              Tracking Code
            </label>
            <div className="flex gap-3">
              <Input
                type="text"
                placeholder="e.g., DK-A1B2-C3D4"
                value={trackingCode}
                onChange={(e) => setTrackingCode(e.target.value.toUpperCase())}
                className="font-mono uppercase"
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
              <Button onClick={handleSearch} disabled={isSearching}>
                {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              </Button>
            </div>
            {error && (
              <p className="mt-3 text-sm text-destructive flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                {error}
              </p>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              Enter the tracking code you received when you submitted your report
            </p>
          </div>
        </div>

        {/* Case Details */}
        {incident && (
          <div className="max-w-3xl mx-auto mt-8 animate-fade-in">
            {/* Status Header */}
            <div className="card-elevated p-6 mb-6">
              <div className="flex items-start justify-between flex-wrap gap-4">
                <div className="min-w-0">
                  <p className="text-sm text-muted-foreground">Tracking Code</p>
                  <p className="text-xl font-mono font-bold text-foreground">{incident.tracking_code}</p>
                  {incident.title && (
                    <p className="text-base font-semibold text-foreground mt-2">{toTitleCase(incident.title)}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    Last updated {formatDateTime(incident.updated_at)}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {incident.is_anonymous && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground">
                        Submitted anonymously
                      </span>
                    )}
                    {incident.priority && (
                      <span className={cn(
                        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize",
                        priorityColor[incident.priority] || "bg-muted text-muted-foreground"
                      )}>
                        {incident.priority} priority
                      </span>
                    )}
                  </div>
                </div>
                <div className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium",
                  statusConfig[incident.status].color
                )}>
                  {StatusIcon && <StatusIcon className="h-4 w-4" />}
                  {statusConfig[incident.status].label}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-6 pt-6 border-t border-border">
                <div className="flex justify-between items-center mb-2">
                  {statusSteps.slice(0, -1).map((step, index) => {
                    const currentIndex = getCurrentStepIndex(incident.status);
                    const isCompleted = index < currentIndex;
                    const isCurrent = index === currentIndex;
                    const StepIcon = statusConfig[step].icon;
                    
                    return (
                      <div key={step} className="flex flex-col items-center flex-1">
                        <div className={cn(
                          "h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium transition-colors",
                          isCompleted ? "bg-primary text-primary-foreground" :
                          isCurrent ? "bg-primary text-primary-foreground ring-4 ring-primary/20" :
                          "bg-muted text-muted-foreground"
                        )}>
                          {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : <StepIcon className="h-4 w-4" />}
                        </div>
                        <span className={cn(
                          "text-xs mt-2 text-center hidden sm:block",
                          isCurrent ? "font-medium text-foreground" : "text-muted-foreground"
                        )}>
                          {statusConfig[step].label}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="relative h-2 bg-muted rounded-full mt-4 sm:mt-0">
                  <div 
                    className="absolute h-2 bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${(getCurrentStepIndex(incident.status) / (statusSteps.length - 2)) * 100}%` }}
                  />
                </div>
              </div>

              {/* Case Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6 pt-6 border-t border-border">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <FileText className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Incident Type</p>
                    <p className="text-sm font-medium text-foreground mt-0.5">
                      {incidentTypeLabels[incident.incident_type] || incident.incident_type}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <MapPin className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Location</p>
                    <p className="text-sm font-medium text-foreground mt-0.5">{toTitleCase(incident.location)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <CalendarIcon className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Submitted</p>
                    <p className="text-sm font-medium text-foreground mt-0.5">{formatDate(incident.created_at)}</p>
                  </div>
                </div>
                {incident.city && (
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <MapPin className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">City</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">{toTitleCase(incident.city)}</p>
                    </div>
                  </div>
                )}
                {incident.district && (
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <MapPin className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">District</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">{toTitleCase(incident.district)}</p>
                    </div>
                  </div>
                )}
                {incident.region && (
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <MapPin className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Region</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">{toTitleCase(incident.region)}</p>
                    </div>
                  </div>
                )}
                {incident.incident_date && (
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <CalendarIcon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Incident Date</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">{formatDate(incident.incident_date)}</p>
                    </div>
                  </div>
                )}
                {incident.incident_time && (
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Clock className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Incident Time</p>
                      <p className="text-sm font-medium text-foreground mt-0.5">{incident.incident_time}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* GPS Coordinates */}
              {(locationEntries.length > 0 || (incident.latitude != null && incident.longitude != null)) && (
                <div className="mt-6 pt-6 border-t border-border">
                  <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    GPS Coordinates
                    {locationEntries.length > 0 && (
                      <span className="text-xs font-normal text-muted-foreground">
                        ({locationEntries.length} {locationEntries.length === 1 ? "entry" : "entries"})
                      </span>
                    )}
                  </h4>

                  {locationEntries.length > 0 ? (
                    <div className="space-y-3">
                      {locationEntries.map((loc, idx) => (
                        <div
                          key={loc.id}
                          className="grid grid-cols-1 sm:grid-cols-4 gap-3 p-3 rounded-lg border border-border bg-muted/30"
                        >
                          <div>
                            <p className="text-xs text-muted-foreground">#{idx + 1} Latitude</p>
                            <p className="text-sm font-mono text-foreground mt-0.5">{Number(loc.latitude).toFixed(6)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Longitude</p>
                            <p className="text-sm font-mono text-foreground mt-0.5">{Number(loc.longitude).toFixed(6)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Source</p>
                            <p className="text-sm font-medium text-foreground mt-0.5 capitalize">{loc.source || "—"}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{formatDateTime(loc.created_at)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Map</p>
                            <a
                              href={`https://www.google.com/maps?q=${loc.latitude},${loc.longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline mt-0.5"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Open
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Latitude</p>
                        <p className="text-sm font-mono text-foreground mt-0.5">{Number(incident.latitude).toFixed(6)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Longitude</p>
                        <p className="text-sm font-mono text-foreground mt-0.5">{Number(incident.longitude).toFixed(6)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Map</p>
                        <a
                          href={`https://www.google.com/maps?q=${incident.latitude},${incident.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline mt-0.5"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Open in Google Maps
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Description */}
              <div className="mt-6 pt-6 border-t border-border">
                <h4 className="text-sm font-medium text-foreground mb-2">Description</h4>
                <p className="text-sm text-muted-foreground">{toTitleCase(incident.description)}</p>
              </div>

              {/* Resolution */}
              {incident.resolution && (
                <div className="mt-6 pt-6 border-t border-border">
                  <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    Resolution
                  </h4>
                  <p className="text-sm text-muted-foreground bg-green-50 border border-green-100 rounded-lg p-4">
                    {incident.resolution}
                  </p>
                </div>
              )}

              {/* Additional Details (custom form responses) */}
              {customResponses.length > 0 && (
                <div className="mt-6 pt-6 border-t border-border">
                  <h4 className="text-sm font-medium text-foreground mb-3">Additional Details</h4>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                    {customResponses.map((r) => (
                      <div key={r.response_id}>
                        <dt className="text-xs text-muted-foreground">{getText(r.label, r.label_so)}</dt>
                        <dd className="text-sm text-foreground mt-0.5 break-words">{formatResponseValue(r)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {/* Evidence Files */}
              {(loadingEvidence || evidenceFiles.length > 0) && (
                <div className="mt-6 pt-6 border-t border-border">
                  <h4 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
                    <ImageIcon className="h-4 w-4 text-primary" />
                    Submitted Evidence{evidenceFiles.length > 0 ? ` (${evidenceFiles.length} file${evidenceFiles.length !== 1 ? 's' : ''})` : ''}
                  </h4>

                  {loadingEvidence ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {evidenceFiles.map((file, index) => {
                        const meta = evidenceEntries.find((e) => e.file_path === file.path);
                        const displayName = meta?.file_name || file.path.split('/').pop();
                        return (
                          <a
                            key={index}
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group relative rounded-lg border border-border bg-muted/50 overflow-hidden hover:border-primary/50 transition-colors"
                          >
                            {file.isImage ? (
                              <img src={file.url} alt={`Evidence ${index + 1}`} className="w-full h-24 object-cover" />
                            ) : (
                              <div className="w-full h-24 flex items-center justify-center bg-muted">
                                <Film className="h-8 w-8 text-muted-foreground" />
                              </div>
                            )}
                            <div className="p-2">
                              <p className="text-xs text-foreground truncate font-medium" title={displayName || undefined}>
                                {displayName}
                              </p>
                              {meta?.file_type && (
                                <p className="text-[10px] text-muted-foreground truncate">{meta.file_type}</p>
                              )}
                              {meta?.created_at && (
                                <p className="text-[10px] text-muted-foreground truncate">{formatDate(meta.created_at)}</p>
                              )}
                            </div>
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <ExternalLink className="h-5 w-5 text-white" />
                            </div>
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Timeline */}
            <div className="card-elevated p-6">
              <h3 className="font-semibold text-foreground mb-6 flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Case Updates
              </h3>
              
              <div className="space-y-4">
                {statusHistory.slice().reverse().map((h) => {
                  const cfg = statusConfig[h.new_status];
                  const Icon = cfg?.icon || FileText;
                  return (
                    <div key={h.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                          <Icon className="h-5 w-5" />
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">{formatDateTime(h.created_at)}</p>
                        <p className="font-medium text-foreground mt-1">
                          Status changed to {cfg?.label || h.new_status}
                        </p>
                      </div>
                    </div>
                  );
                })}

                <div className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="h-10 w-10 rounded-full bg-muted text-muted-foreground flex items-center justify-center shrink-0">
                      <FileText className="h-5 w-5" />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{formatDateTime(incident.created_at)}</p>
                    <p className="font-medium text-foreground mt-1">Report Submitted</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      You submitted this incident report.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty state */}
        {hasSearched && !incident && !error && (
          <div className="max-w-xl mx-auto mt-8 text-center">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No case found with that tracking code.</p>
          </div>
        )}
      </section>

      {/* Additional Sections from Page Builder */}
      {additionalSections.map(section => (
        <SectionRenderer key={section.id} section={section} />
      ))}
    </Layout>
  );
}