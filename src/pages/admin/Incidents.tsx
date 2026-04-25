import { useEffect, useState, useMemo, useRef, lazy, Suspense } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  Filter,
  ChevronRight,
  ChevronLeft,
  MapPin,
  Calendar,
  Clock,
  Loader2,
  Download,
  CalendarIcon,
  X,
  UserCheck,
  ChevronsLeft,
  ChevronsRight,
  List,
  Map,
  Trash2,
} from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { format, startOfDay, endOfDay } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import type { Database } from "@/integrations/supabase/types";
import { 
  fetchIncidentsForRole, 
  useCanViewReporterPII,
  type IncidentWithOptionalPII 
} from "@/hooks/useIncidents";

// Lazy load the map component for better performance
const IncidentMap = lazy(() => import("@/components/admin/IncidentMap").then(m => ({ default: m.IncidentMap })));

type Incident = Database["public"]["Tables"]["incidents"]["Row"];
type IncidentStatus = Database["public"]["Enums"]["incident_status"];
type IncidentType = Database["public"]["Enums"]["incident_type"];

import {
  INCIDENT_STATUS_CONFIG as statusConfig,
  INCIDENT_TYPE_LABELS as incidentTypeLabels,
  INCIDENT_PRIORITY_CONFIG as priorityConfig,
  SOMALI_REGION_CONFIG as somaliRegions,
} from "@/lib/incidentBadges";

const toTitleCase = (str: string | null | undefined): string => {
  if (!str) return "";
  return str.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
};

const escapeCSVField = (field: string | null | undefined): string => {
  if (field === null || field === undefined) return "";
  const str = String(field);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const ITEMS_PER_PAGE_OPTIONS = [10, 25, 50, 100];

export default function AdminIncidents() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [incidents, setIncidents] = useState<IncidentWithOptionalPII[]>([]);
  const canViewReporterPII = useCanViewReporterPII();
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "all");
  const [typeFilter, setTypeFilter] = useState(searchParams.get("type") || "all");
  const [priorityFilter, setPriorityFilter] = useState(searchParams.get("priority") || "all");
  const [regionFilter, setRegionFilter] = useState(searchParams.get("region") || "all");
  const [myAssignedOnly, setMyAssignedOnly] = useState(searchParams.get("assigned") === "me");
  const [viewMode, setViewMode] = useState<"list" | "map">(
    (searchParams.get("view") as "list" | "map") || "list"
  );
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [dateFrom, setDateFrom] = useState<Date | undefined>(
    searchParams.get("from") ? new Date(searchParams.get("from")!) : undefined
  );
  const [dateTo, setDateTo] = useState<Date | undefined>(
    searchParams.get("to") ? new Date(searchParams.get("to")!) : undefined
  );
  const [currentPage, setCurrentPage] = useState(
    parseInt(searchParams.get("page") || "1", 10)
  );
  const [itemsPerPage, setItemsPerPage] = useState(
    parseInt(searchParams.get("perPage") || "25", 10)
  );
  const [selectedIncidents, setSelectedIncidents] = useState<Set<string>>(new Set());
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [tabletSearchOpen, setTabletSearchOpen] = useState(false);
  const tabletSearchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (tabletSearchOpen) tabletSearchInputRef.current?.focus();
  }, [tabletSearchOpen]);
  const { toast } = useToast();
  const { user, userRole, isAdmin, isModerator, isViewer, isSupervision } = useAuth();
  const canDelete = isAdmin; // Only admins can delete incidents

  useEffect(() => {
    const loadIncidents = async () => {
      setIsLoading(true);
      try {
        // Use role-based fetch to protect reporter PII
        const { data, error } = await fetchIncidentsForRole(userRole);
        
        if (error) throw error;
        
        let filtered = data || [];
        
        // Apply filters client-side
        if (statusFilter !== "all") {
          filtered = filtered.filter(inc => inc.status === statusFilter);
        }
        
        if (typeFilter !== "all") {
          filtered = filtered.filter(inc => inc.incident_type === typeFilter);
        }
        
        if (priorityFilter !== "all") {
          filtered = filtered.filter(inc => inc.priority === priorityFilter);
        }
        
        if (regionFilter !== "all") {
          filtered = filtered.filter(inc => inc.region === regionFilter);
        }
        
        if (dateFrom) {
          filtered = filtered.filter(inc => 
            new Date(inc.created_at) >= startOfDay(dateFrom)
          );
        }
        
        if (dateTo) {
          filtered = filtered.filter(inc => 
            new Date(inc.created_at) <= endOfDay(dateTo)
          );
        }
        
        if (myAssignedOnly && user) {
          filtered = filtered.filter(inc => inc.assigned_to === user.id);
        }

        // Client-side search filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          filtered = filtered.filter(
            (inc) =>
              inc.tracking_code.toLowerCase().includes(q) ||
              inc.title.toLowerCase().includes(q) ||
              inc.location.toLowerCase().includes(q) ||
              inc.description.toLowerCase().includes(q)
          );
        }

        setIncidents(filtered);
      } catch (err) {
        console.error("Error fetching incidents:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadIncidents();
  }, [statusFilter, typeFilter, priorityFilter, regionFilter, searchQuery, dateFrom, dateTo, myAssignedOnly, user, userRole]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
    const params = new URLSearchParams(searchParams);
    params.delete("page");
    setSearchParams(params, { replace: true });
  }, [statusFilter, typeFilter, priorityFilter, regionFilter, searchQuery, dateFrom, dateTo, myAssignedOnly]);

  // Pagination calculations
  const totalItems = incidents.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems);

  const paginatedIncidents = useMemo(() => {
    return incidents.slice(startIndex, endIndex);
  }, [incidents, startIndex, endIndex]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    const params = new URLSearchParams(searchParams);
    if (page > 1) {
      params.set("page", page.toString());
    } else {
      params.delete("page");
    }
    setSearchParams(params);
    // Scroll to top of list
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleItemsPerPageChange = (value: string) => {
    const newItemsPerPage = parseInt(value, 10);
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
    const params = new URLSearchParams(searchParams);
    params.set("perPage", value);
    params.delete("page");
    setSearchParams(params);
  };

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set("search", value);
    } else {
      params.delete("search");
    }
    setSearchParams(params);
  };

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    const params = new URLSearchParams(searchParams);
    if (value !== "all") {
      params.set("status", value);
    } else {
      params.delete("status");
    }
    setSearchParams(params);
  };

  const handleTypeFilter = (value: string) => {
    setTypeFilter(value);
    const params = new URLSearchParams(searchParams);
    if (value !== "all") {
      params.set("type", value);
    } else {
      params.delete("type");
    }
    setSearchParams(params);
  };

  const handlePriorityFilter = (value: string) => {
    setPriorityFilter(value);
    const params = new URLSearchParams(searchParams);
    if (value !== "all") {
      params.set("priority", value);
    } else {
      params.delete("priority");
    }
    setSearchParams(params);
  };

  const handleRegionFilter = (value: string) => {
    setRegionFilter(value);
    const params = new URLSearchParams(searchParams);
    if (value !== "all") {
      params.set("region", value);
    } else {
      params.delete("region");
    }
    setSearchParams(params);
  };

  const handleDateFromChange = (date: Date | undefined) => {
    setDateFrom(date);
    const params = new URLSearchParams(searchParams);
    if (date) {
      params.set("from", format(date, "yyyy-MM-dd"));
    } else {
      params.delete("from");
    }
    setSearchParams(params);
  };

  const handleDateToChange = (date: Date | undefined) => {
    setDateTo(date);
    const params = new URLSearchParams(searchParams);
    if (date) {
      params.set("to", format(date, "yyyy-MM-dd"));
    } else {
      params.delete("to");
    }
    setSearchParams(params);
  };

  const clearDateFilters = () => {
    setDateFrom(undefined);
    setDateTo(undefined);
    const params = new URLSearchParams(searchParams);
    params.delete("from");
    params.delete("to");
    setSearchParams(params);
  };

  const handleMyAssignedToggle = () => {
    const newValue = !myAssignedOnly;
    setMyAssignedOnly(newValue);
    const params = new URLSearchParams(searchParams);
    if (newValue) {
      params.set("assigned", "me");
    } else {
      params.delete("assigned");
    }
    setSearchParams(params);
  };

  const handleViewModeChange = (mode: string) => {
    const newMode = mode as "list" | "map";
    setViewMode(newMode);
    const params = new URLSearchParams(searchParams);
    if (newMode !== "list") {
      params.set("view", newMode);
    } else {
      params.delete("view");
    }
    setSearchParams(params);
  };

  const handleIncidentSelect = (incident: Incident) => {
    setSelectedIncident(incident);
  };

  const handleCheckboxChange = (incidentId: string, checked: boolean) => {
    setSelectedIncidents((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(incidentId);
      } else {
        next.delete(incidentId);
      }
      return next;
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIncidents(new Set(paginatedIncidents.map((inc) => inc.id)));
    } else {
      setSelectedIncidents(new Set());
    }
  };

  const handleBulkDelete = async () => {
    if (!canDelete || selectedIncidents.size === 0) return;
    
    setIsDeleting(true);
    try {
      // Get the incidents to delete for evidence cleanup
      const incidentsToDelete = incidents.filter((inc) => selectedIncidents.has(inc.id));
      
      // Delete evidence files from storage
      for (const incident of incidentsToDelete) {
        if (incident.evidence_files?.length) {
          await supabase.storage.from("evidence").remove(incident.evidence_files);
        }
      }
      
      // Delete incidents from database
      const { error } = await supabase
        .from("incidents")
        .delete()
        .in("id", Array.from(selectedIncidents));
      
      if (error) throw error;
      
      toast({
        title: "Incidents Deleted",
        description: `Successfully deleted ${selectedIncidents.size} incident${selectedIncidents.size !== 1 ? "s" : ""}`,
      });
      
      // Update local state
      setIncidents((prev) => prev.filter((inc) => !selectedIncidents.has(inc.id)));
      setSelectedIncidents(new Set());
      setShowDeleteDialog(false);
    } catch (err) {
      console.error("Error deleting incidents:", err);
      toast({
        title: "Delete Failed",
        description: "Could not delete the selected incidents",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const isAllSelected = paginatedIncidents.length > 0 && 
    paginatedIncidents.every((inc) => selectedIncidents.has(inc.id));
  const isSomeSelected = paginatedIncidents.some((inc) => selectedIncidents.has(inc.id));

  const handleExportCSV = async () => {
    if (incidents.length === 0) {
      toast({
        title: "No data to export",
        description: "Apply filters or wait for incidents to load",
        variant: "destructive",
      });
      return;
    }

    setIsExporting(true);
    try {
      // Only include reporter PII columns for roles that can view them
      const headers = canViewReporterPII
        ? [
            "Tracking Code",
            "Title",
            "Status",
            "Type",
            "Priority",
            "Region",
            "Location",
            "Description",
            "Incident Date",
            "Incident Time",
            "Reporter Name",
            "Reporter Email",
            "Reporter Phone",
            "Anonymous",
            "Resolution",
            "Created At",
            "Updated At",
          ]
        : [
            "Tracking Code",
            "Title",
            "Status",
            "Type",
            "Priority",
            "Region",
            "Location",
            "Description",
            "Incident Date",
            "Incident Time",
            "Anonymous",
            "Resolution",
            "Created At",
            "Updated At",
          ];

      const rows = incidents.map((inc) => {
        const baseFields = [
          escapeCSVField(inc.tracking_code),
          escapeCSVField(inc.title),
          escapeCSVField(statusConfig[inc.status]?.label || inc.status),
          escapeCSVField(incidentTypeLabels[inc.incident_type] || inc.incident_type),
          escapeCSVField(inc.priority),
          escapeCSVField(inc.region?.replace("_", " ")),
          escapeCSVField(inc.location),
          escapeCSVField(inc.description),
          escapeCSVField(inc.incident_date),
          escapeCSVField(inc.incident_time),
        ];
        
        if (canViewReporterPII) {
          return [
            ...baseFields,
            escapeCSVField(inc.is_anonymous ? "Anonymous" : inc.reporter_name),
            escapeCSVField(inc.is_anonymous ? "" : inc.reporter_email),
            escapeCSVField(inc.is_anonymous ? "" : inc.reporter_phone),
            escapeCSVField(inc.is_anonymous ? "Yes" : "No"),
            escapeCSVField(inc.resolution),
            escapeCSVField(format(new Date(inc.created_at), "yyyy-MM-dd HH:mm:ss")),
            escapeCSVField(format(new Date(inc.updated_at), "yyyy-MM-dd HH:mm:ss")),
          ];
        } else {
          return [
            ...baseFields,
            escapeCSVField(inc.is_anonymous ? "Yes" : "No"),
            escapeCSVField(inc.resolution),
            escapeCSVField(format(new Date(inc.created_at), "yyyy-MM-dd HH:mm:ss")),
            escapeCSVField(format(new Date(inc.updated_at), "yyyy-MM-dd HH:mm:ss")),
          ];
        }
      });

      const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `incidents-export-${format(new Date(), "yyyy-MM-dd")}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Export successful",
        description: `Exported ${incidents.length} incident${incidents.length !== 1 ? "s" : ""} to CSV`,
      });
    } catch (err) {
      console.error("Export error:", err);
      toast({
        title: "Export failed",
        description: "Could not export incidents to CSV",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Incidents</h1>
            <p className="text-muted-foreground mt-1">
              Manage and review all reported incidents
            </p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap">
            {/* View Mode Toggle */}
            <Tabs value={viewMode} onValueChange={handleViewModeChange}>
              <TabsList className="grid w-[140px] grid-cols-2">
                <TabsTrigger value="list" className="gap-1.5">
                  <List className="h-4 w-4" />
                  List
                </TabsTrigger>
                <TabsTrigger value="map" className="gap-1.5">
                  <Map className="h-4 w-4" />
                  Map
                </TabsTrigger>
              </TabsList>
            </Tabs>
            
            <Button
              variant="outline"
              onClick={handleExportCSV}
              disabled={isExporting || isLoading || incidents.length === 0}
            >
              {isExporting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Download className="h-4 w-4 mr-2" />
              )}
              Export CSV
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="card-elevated p-4 mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Mobile + Desktop: full input */}
            <div className="flex-1 relative md:hidden lg:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by tracking code, title, location..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Tablet only: collapsible icon → input */}
            <div className="hidden md:block lg:hidden">
              {tabletSearchOpen ? (
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    ref={tabletSearchInputRef}
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        handleSearch("");
                        setTabletSearchOpen(false);
                      }
                    }}
                    onBlur={() => {
                      if (!searchQuery) setTabletSearchOpen(false);
                    }}
                    className="pl-10 pr-9"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        handleSearch("");
                        tabletSearchInputRef.current?.focus();
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
                      aria-label="Clear search"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setTabletSearchOpen(true)}
                  aria-label="Open search"
                >
                  <Search className="h-4 w-4" />
                </Button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:flex gap-3 sm:flex-wrap">
              <Select value={statusFilter} onValueChange={handleStatusFilter}>
                <SelectTrigger className="w-full sm:w-40 bg-background">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  <SelectItem value="all">All Status</SelectItem>
                  {Object.entries(statusConfig).map(([value, { label }]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={typeFilter} onValueChange={handleTypeFilter}>
                <SelectTrigger className="w-full sm:w-48 bg-background">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  <SelectItem value="all">All Types</SelectItem>
                  {Object.entries(incidentTypeLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={handlePriorityFilter}>
                <SelectTrigger className="w-full sm:w-36 bg-background">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  <SelectItem value="all">All Priority</SelectItem>
                  {Object.entries(priorityConfig).map(([value, { label }]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={regionFilter} onValueChange={handleRegionFilter}>
                <SelectTrigger className="w-full sm:w-48 bg-background">
                  <MapPin className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Region" />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  <SelectItem value="all">All Regions</SelectItem>
                  {Object.entries(somaliRegions).map(([value, { label }]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant={myAssignedOnly ? "default" : "outline"}
                onClick={handleMyAssignedToggle}
                className="gap-2 w-full sm:w-auto col-span-2 sm:col-span-1"
              >
                <UserCheck className="h-4 w-4" />
                My Assigned
              </Button>
            </div>
          </div>

          {/* Date Range Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-muted-foreground">Date range:</span>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-[150px] justify-start text-left font-normal",
                    !dateFrom && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateFrom ? format(dateFrom, "MMM d, yyyy") : "From"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-background z-50" align="start">
                <CalendarComponent
                  mode="single"
                  selected={dateFrom}
                  onSelect={handleDateFromChange}
                  disabled={(date) => (dateTo ? date > dateTo : false)}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>

            <span className="text-muted-foreground">to</span>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-[150px] justify-start text-left font-normal",
                    !dateTo && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateTo ? format(dateTo, "MMM d, yyyy") : "To"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-background z-50" align="start">
                <CalendarComponent
                  mode="single"
                  selected={dateTo}
                  onSelect={handleDateToChange}
                  disabled={(date) => (dateFrom ? date < dateFrom : false)}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>

            {(dateFrom || dateTo) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearDateFilters}
                className="h-8 px-2"
              >
                <X className="h-4 w-4 mr-1" />
                Clear dates
              </Button>
            )}
          </div>
        </div>

        {/* Map View */}
        {viewMode === "map" && (
          <div className="h-[600px] card-elevated overflow-hidden">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <Suspense fallback={
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              }>
                <IncidentMap
                  incidents={incidents}
                  selectedIncident={selectedIncident}
                  onIncidentSelect={handleIncidentSelect}
                />
              </Suspense>
            )}
          </div>
        )}

        {/* Incidents List */}
        {viewMode === "list" && (
          <div className="card-elevated overflow-x-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : incidents.length === 0 ? (
              <div className="text-center py-16 px-4">
                <p className="text-muted-foreground">No incidents found</p>
                {(isModerator || isViewer) && (
                  <p className="text-sm text-muted-foreground mt-2">
                    You only see incidents in the region of your assigned polling station. Ask an admin to update your polling station if this seems wrong.
                  </p>
                )}
              </div>
            ) : (
              <>
                {/* Bulk Actions Header - Admin Only */}
                {canDelete && (
                  <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b">
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={isAllSelected}
                        onCheckedChange={(checked) => handleSelectAll(checked === true)}
                        aria-label="Select all incidents on this page"
                      />
                      <span className="text-sm text-muted-foreground">
                        {selectedIncidents.size > 0
                          ? `${selectedIncidents.size} selected`
                          : "Select all"}
                      </span>
                    </div>
                    {selectedIncidents.size > 0 && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setShowDeleteDialog(true)}
                        className="gap-2"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete Selected ({selectedIncidents.size})
                      </Button>
                    )}
                  </div>
                )}
                {/* Desktop list view */}
                <div className="hidden sm:block divide-y divide-border">
                  {paginatedIncidents.map((incident) => (
                    <div
                      key={incident.id}
                      className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors"
                    >
                      {canDelete && (
                        <Checkbox
                          checked={selectedIncidents.has(incident.id)}
                          onCheckedChange={(checked) =>
                            handleCheckboxChange(incident.id, checked === true)
                          }
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Select incident ${incident.tracking_code}`}
                        />
                      )}
                      <Link
                        to={`/admin/incidents/${incident.id}`}
                        className="flex-1 min-w-0"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-3 mb-2">
                              <span className="font-mono text-sm text-primary font-medium">
                                {incident.tracking_code}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded text-xs font-medium ${
                                  statusConfig[incident.status].color
                                }`}
                              >
                                {statusConfig[incident.status].label}
                              </span>
                              {incident.pending_status && (
                                <span className="px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                  Pending: {statusConfig[incident.pending_status].label}
                                </span>
                              )}
                            </div>
                            <h3 className="font-medium text-foreground truncate">
                              {toTitleCase(incident.title)}
                            </h3>
                            <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5" />
                                {[incident.city, incident.location]
                                  .filter(Boolean)
                                  .map((s) => toTitleCase(s as string))
                                  .join(", ")}
                              </span>
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5" />
                                {format(new Date(incident.created_at), "MMM d, yyyy")}
                              </span>
                              {incident.incident_time && (
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3.5 w-3.5" />
                                  {incident.incident_time.slice(0, 5)}
                                </span>
                              )}
                              <span className="px-2 py-0.5 bg-muted rounded text-xs">
                                {incidentTypeLabels[incident.incident_type]}
                              </span>
                              {incident.priority && priorityConfig[incident.priority] && (
                                <span
                                  className={`px-2 py-0.5 rounded text-xs font-medium ${priorityConfig[incident.priority].color}`}
                                >
                                  {priorityConfig[incident.priority].label}
                                </span>
                              )}
                              {incident.region && somaliRegions[incident.region] && (
                                <span
                                  className={`px-2 py-0.5 rounded text-xs font-medium ${somaliRegions[incident.region].color}`}
                                >
                                  {somaliRegions[incident.region].label}
                                </span>
                              )}
                            </div>
                          </div>
                          <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>

                {/* Mobile card view */}
                <div className="sm:hidden grid gap-3 p-3">
                  {paginatedIncidents.map((incident) => (
                    <Link
                      key={incident.id}
                      to={`/admin/incidents/${incident.id}`}
                      className="block rounded-lg border border-border bg-background p-4 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-sm text-primary font-medium">
                          {incident.tracking_code}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium ${
                            statusConfig[incident.status].color
                          }`}
                        >
                          {statusConfig[incident.status].label}
                        </span>
                      </div>
                      {incident.pending_status && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 mb-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                          Pending: {statusConfig[incident.pending_status].label}
                        </span>
                      )}
                      <h3 className="font-medium text-foreground mb-2 line-clamp-2">
                        {toTitleCase(incident.title)}
                      </h3>
                      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {[incident.city, incident.location]
                            .filter(Boolean)
                            .map((s) => toTitleCase(s as string))
                            .join(", ")}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {format(new Date(incident.created_at), "MMM d, yyyy")}
                        </span>
                        {incident.incident_time && (
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {incident.incident_time.slice(0, 5)}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        <span className="px-2 py-0.5 bg-muted rounded text-xs">
                          {incidentTypeLabels[incident.incident_type]}
                        </span>
                        {incident.priority && priorityConfig[incident.priority] && (
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-medium ${priorityConfig[incident.priority].color}`}
                          >
                            {priorityConfig[incident.priority].label}
                          </span>
                        )}
                        {incident.region && somaliRegions[incident.region] && (
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-medium ${somaliRegions[incident.region].color}`}
                          >
                            {somaliRegions[incident.region].label}
                          </span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Pagination Controls - only show for list view */}
        {viewMode === "list" && !isLoading && incidents.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>
                Showing {startIndex + 1}-{endIndex} of {totalItems} incident{totalItems !== 1 ? "s" : ""}
              </span>
              <span className="mx-2">|</span>
              <span>Items per page:</span>
              <Select value={itemsPerPage.toString()} onValueChange={handleItemsPerPageChange}>
                <SelectTrigger className="w-[70px] h-8 bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  {ITEMS_PER_PAGE_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option.toString()}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => handlePageChange(1)}
                disabled={currentPage === 1}
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <div className="flex items-center gap-1 px-2">
                {/* Show page numbers */}
                {(() => {
                  const pages = [];
                  const maxVisiblePages = 5;
                  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
                  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

                  if (endPage - startPage + 1 < maxVisiblePages) {
                    startPage = Math.max(1, endPage - maxVisiblePages + 1);
                  }

                  if (startPage > 1) {
                    pages.push(
                      <Button
                        key={1}
                        variant={currentPage === 1 ? "default" : "outline"}
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handlePageChange(1)}
                      >
                        1
                      </Button>
                    );
                    if (startPage > 2) {
                      pages.push(
                        <span key="dots-start" className="px-1 text-muted-foreground">
                          ...
                        </span>
                      );
                    }
                  }

                  for (let i = startPage; i <= endPage; i++) {
                    if (i === 1 && startPage > 1) continue;
                    if (i === totalPages && endPage < totalPages) continue;
                    pages.push(
                      <Button
                        key={i}
                        variant={currentPage === i ? "default" : "outline"}
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handlePageChange(i)}
                      >
                        {i}
                      </Button>
                    );
                  }

                  if (endPage < totalPages) {
                    if (endPage < totalPages - 1) {
                      pages.push(
                        <span key="dots-end" className="px-1 text-muted-foreground">
                          ...
                        </span>
                      );
                    }
                    pages.push(
                      <Button
                        key={totalPages}
                        variant={currentPage === totalPages ? "default" : "outline"}
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handlePageChange(totalPages)}
                      >
                        {totalPages}
                      </Button>
                    );
                  }

                  return pages;
                })()}
              </div>

              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => handlePageChange(totalPages)}
                disabled={currentPage === totalPages}
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Bulk Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selectedIncidents.size} Incident{selectedIncidents.size !== 1 ? "s" : ""}?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the selected 
              incident{selectedIncidents.size !== 1 ? "s" : ""} and all associated evidence files.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
