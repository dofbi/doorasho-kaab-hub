import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Search,
  MapPin,
  MoreHorizontal,
  Edit,
  Trash2,
  Loader2,
  X,
  Check,
  Upload,
  Download,
  Navigation,
  MapPinned,
} from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { CSVImportDialog } from "@/components/admin/CSVImportDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { SOMALI_REGION_CONFIG } from "@/lib/incidentBadges";

interface PollingStation {
  id: string;
  name: string;
  address: string;
  region: string | null;
  federal_state: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  hours: string | null;
  phone: string | null;
  capacity: string | null;
  voters_count: number | null;
  registered: number | null;
  voted: number | null;
  is_active: boolean | null;
  created_at: string;
  created_by: string | null;
}

const capacityOptions = ["Low", "Medium", "High"];
const FEDERAL_STATE_NONE = "__none__";

const defaultFormData = {
  name: "",
  address: "",
  federal_state: "",
  region: "",
  city: "",
  hours: "6:00 AM - 8:00 PM",
  phone: "",
  capacity: "Medium",
  registered: "",
  voted: "",
  latitude: "",
  longitude: "",
  is_active: true,
};

export default function PollingStations() {
  const [searchQuery, setSearchQuery] = useState("");
  const [federalStateFilter, setFederalStateFilter] = useState<string>("all");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [cityFilter, setCityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editingStation, setEditingStation] = useState<PollingStation | null>(null);
  const [deleteStation, setDeleteStation] = useState<PollingStation | null>(null);
  const [formData, setFormData] = useState(defaultFormData);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const { user, userRole } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isModeratorOnly = userRole === "moderator";

  // Fetch the moderator's assigned federal state (via their assigned polling station)
  const { data: moderatorFederalState } = useQuery({
    queryKey: ["my-federal-state", user?.id],
    enabled: !!user?.id && isModeratorOnly,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("polling_station:polling_stations(federal_state)")
        .eq("id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return (data?.polling_station as { federal_state: string | null } | null)?.federal_state ?? null;
    },
  });

  const { data: stations, isLoading } = useQuery({
    queryKey: ["polling-stations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("polling_stations")
        .select("*")
        .order("name", { ascending: true });
      if (error) throw error;
      return data as PollingStation[];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (data: typeof formData & { id?: string }) => {
      const payload = {
        name: data.name,
        address: data.address,
        region: data.region || null,
        federal_state: data.federal_state || null,
        city: data.city || null,
        hours: data.hours || null,
        phone: data.phone || null,
        capacity: data.capacity || null,
        registered: data.registered === "" ? 0 : Math.max(0, parseInt(data.registered, 10) || 0),
        voted: data.voted === "" ? 0 : Math.max(0, parseInt(data.voted, 10) || 0),
        latitude: data.latitude ? parseFloat(data.latitude) : null,
        longitude: data.longitude ? parseFloat(data.longitude) : null,
        is_active: data.is_active,
        created_by: user?.id,
      };

      if (data.id) {
        const { error } = await supabase
          .from("polling_stations")
          .update(payload)
          .eq("id", data.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("polling_stations").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["polling-stations"] });
      toast({
        title: editingStation ? "Station updated" : "Station created",
        description: "Polling station has been saved successfully.",
      });
      handleCloseForm();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save polling station.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("polling_stations").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["polling-stations"] });
      toast({
        title: "Deleted",
        description: "Polling station has been deleted.",
      });
      setDeleteStation(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete polling station.",
        variant: "destructive",
      });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const { error } = await supabase
        .from("polling_stations")
        .update({ is_active: !isActive })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["polling-stations"] });
    },
  });

  const bulkImportMutation = useMutation({
    mutationFn: async (stations: {
      name: string;
      address: string;
      federal_state: string | null;
      region: string | null;
      city: string | null;
      hours: string | null;
      phone: string | null;
      capacity: string | null;
      registered?: number | null;
      voted?: number | null;
      latitude: number | null;
      longitude: number | null;
      is_active: boolean;
    }[]) => {
      const payload = stations.map((s) => ({
        ...s,
        federal_state:
          isModeratorOnly && moderatorFederalState ? moderatorFederalState : s.federal_state,
        created_by: user?.id,
      }));

      const { error } = await supabase.from("polling_stations").insert(payload);
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["polling-stations"] });
      toast({
        title: "Import successful",
        description: `${variables.length} polling station${variables.length !== 1 ? "s" : ""} imported successfully.`,
      });
      setIsImportOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Import failed",
        description: error.message || "Failed to import polling stations.",
        variant: "destructive",
      });
    },
  });

  const handleOpenCreate = () => {
    setEditingStation(null);
    setFormData({
      ...defaultFormData,
      federal_state: isModeratorOnly && moderatorFederalState ? moderatorFederalState : "",
    });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (station: PollingStation) => {
    setEditingStation(station);
    setFormData({
      name: station.name,
      address: station.address,
      region: station.region || "",
      federal_state: station.federal_state || "",
      city: station.city || "",
      hours: station.hours || "6:00 AM - 8:00 PM",
      phone: station.phone || "",
      capacity: station.capacity || "Medium",
      registered: station.registered != null ? String(station.registered) : "",
      voted: station.voted != null ? String(station.voted) : "",
      latitude: station.latitude?.toString() || "",
      longitude: station.longitude?.toString() || "",
      is_active: station.is_active ?? true,
    });
    setLocationError(null);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingStation(null);
    setFormData(defaultFormData);
    setLocationError(null);
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser");
      return;
    }
    setIsGettingLocation(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData({
          ...formData,
          latitude: position.coords.latitude.toString(),
          longitude: position.coords.longitude.toString(),
        });
        setIsGettingLocation(false);
        toast({ title: "Location Captured", description: "GPS coordinates saved successfully." });
      },
      (error) => {
        setIsGettingLocation(false);
        setLocationError(error.message);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const clearLocation = () => {
    setFormData({ ...formData, latitude: "", longitude: "" });
    setLocationError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const registered = formData.registered === "" ? 0 : parseInt(formData.registered, 10) || 0;
    const voted = formData.voted === "" ? 0 : parseInt(formData.voted, 10) || 0;
    if (registered < 0 || voted < 0) {
      toast({
        title: "Invalid number",
        description: "Voter counts cannot be negative.",
        variant: "destructive",
      });
      return;
    }
    if (voted > registered) {
      toast({
        title: "Invalid data",
        description: "Voted cannot exceed Registered.",
        variant: "destructive",
      });
      return;
    }
    if (isModeratorOnly && moderatorFederalState && formData.federal_state !== moderatorFederalState) {
      toast({
        title: "Not allowed",
        description: "You can only manage stations in your assigned federal state.",
        variant: "destructive",
      });
      return;
    }
    saveMutation.mutate({
      ...formData,
      federal_state:
        isModeratorOnly && moderatorFederalState ? moderatorFederalState : formData.federal_state,
      id: editingStation?.id,
    });
  };

  const federalStateOptions = Array.from(
    new Set((stations ?? []).map((s) => s.federal_state).filter((v): v is string => !!v))
  ).sort();
  const regionOptions = Array.from(
    new Set((stations ?? []).map((s) => s.region).filter((v): v is string => !!v))
  ).sort();
  const cityOptions = Array.from(
    new Set(
      (stations ?? [])
        .filter((s) => regionFilter === "all" || s.region === regionFilter)
        .map((s) => s.city)
        .filter((v): v is string => !!v)
    )
  ).sort();

  // For moderators, lock federal-state filter to their assigned state
  useEffect(() => {
    if (isModeratorOnly && moderatorFederalState && federalStateFilter !== moderatorFederalState) {
      setFederalStateFilter(moderatorFederalState);
    }
  }, [isModeratorOnly, moderatorFederalState, federalStateFilter]);

  // Region/city values that exist within the moderator's federal state (for form dropdowns)
  const scopedRegionOptions = useMemo(() => {
    if (!isModeratorOnly || !moderatorFederalState) return [] as string[];
    return Array.from(
      new Set(
        (stations ?? [])
          .filter((s) => s.federal_state === moderatorFederalState)
          .map((s) => s.region)
          .filter((v): v is string => !!v)
      )
    ).sort();
  }, [stations, isModeratorOnly, moderatorFederalState]);

  const scopedCityOptions = useMemo(() => {
    if (!isModeratorOnly || !moderatorFederalState) return [] as string[];
    return Array.from(
      new Set(
        (stations ?? [])
          .filter(
            (s) =>
              s.federal_state === moderatorFederalState &&
              (!formData.region || s.region === formData.region)
          )
          .map((s) => s.city)
          .filter((v): v is string => !!v)
      )
    ).sort();
  }, [stations, isModeratorOnly, moderatorFederalState, formData.region]);

  // Auto-fill region in the form when there's only one option for the moderator
  useEffect(() => {
    if (!isFormOpen || !isModeratorOnly) return;
    if (scopedRegionOptions.length === 1 && formData.region !== scopedRegionOptions[0]) {
      setFormData((prev) => ({ ...prev, region: scopedRegionOptions[0], city: "" }));
    }
  }, [isFormOpen, isModeratorOnly, scopedRegionOptions, formData.region]);

  // Auto-fill city in the form when there's only one option for the moderator
  useEffect(() => {
    if (!isFormOpen || !isModeratorOnly) return;
    if (scopedCityOptions.length === 1 && formData.city !== scopedCityOptions[0]) {
      setFormData((prev) => ({ ...prev, city: scopedCityOptions[0] }));
    }
  }, [isFormOpen, isModeratorOnly, scopedCityOptions, formData.city]);

  const hasActiveFilters =
    !!searchQuery ||
    (federalStateFilter !== "all" && !isModeratorOnly) ||
    (regionFilter !== "all" && !isModeratorOnly) ||
    (cityFilter !== "all" && !isModeratorOnly) ||
    statusFilter !== "all";

  const handleClearFilters = () => {
    setSearchQuery("");
    if (!isModeratorOnly) {
      setFederalStateFilter("all");
      setRegionFilter("all");
      setCityFilter("all");
    }
    setStatusFilter("all");
  };

  const handleRegionFilterChange = (value: string) => {
    setRegionFilter(value);
    setCityFilter("all");
  };

  const filteredStations = stations?.filter((station) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      station.name.toLowerCase().includes(query) ||
      station.address.toLowerCase().includes(query) ||
      station.region?.toLowerCase().includes(query);
    const matchesFederalState =
      federalStateFilter === "all" || station.federal_state === federalStateFilter;
    const matchesRegion = regionFilter === "all" || station.region === regionFilter;
    const matchesCity = cityFilter === "all" || station.city === cityFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" ? !!station.is_active : !station.is_active);
    return matchesSearch && matchesFederalState && matchesRegion && matchesCity && matchesStatus;
  });

  const handleExportCSV = () => {
    const exportData = (filteredStations && filteredStations.length > 0)
      ? filteredStations
      : (stations ?? []);
    if (!exportData.length) {
      toast({
        title: "Nothing to export",
        description: "No polling stations match the current filters.",
        variant: "destructive",
      });
      return;
    }

    const headers = ["name", "address", "federal_state", "region", "city", "hours", "phone", "capacity", "registered", "voted", "latitude", "longitude", "is_active"];
    const csvRows = [
      headers.join(","),
      ...exportData.map((station) => {
        const values = [
          `"${(station.name || "").replace(/"/g, '""')}"`,
          `"${(station.address || "").replace(/"/g, '""')}"`,
          `"${(station.federal_state || "").toLowerCase().replace(/"/g, '""')}"`,
          `"${(station.region || "").replace(/"/g, '""')}"`,
          `"${(station.city || "").replace(/"/g, '""')}"`,
          `"${(station.hours || "").replace(/"/g, '""')}"`,
          `"${(station.phone || "").replace(/"/g, '""')}"`,
          station.capacity || "",
          station.registered != null ? String(station.registered) : "0",
          station.voted != null ? String(station.voted) : "0",
          station.latitude?.toString() || "",
          station.longitude?.toString() || "",
          station.is_active ? "true" : "false",
        ];
        return values.join(",");
      }),
    ];

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `polling_stations_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Export complete",
      description: hasActiveFilters
        ? `${exportData.length} filtered polling stations exported to CSV.`
        : `${exportData.length} polling stations exported to CSV.`,
    });
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Polling Stations</h1>
            <p className="text-muted-foreground mt-1">
              Manage voting locations for election day
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleExportCSV} disabled={!stations?.length}>
              <Download className="h-4 w-4 mr-2" />
              {hasActiveFilters
                ? `Export Filtered (${filteredStations?.length ?? 0})`
                : `Export All (${stations?.length ?? 0})`}
            </Button>
            <Button variant="outline" onClick={() => setIsImportOpen(true)}>
              <Upload className="h-4 w-4 mr-2" />
              Import CSV
            </Button>
            <Button onClick={handleOpenCreate}>
              <Plus className="h-4 w-4 mr-2" />
              Add Station
            </Button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search stations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            {!isModeratorOnly && (
              <Select value={federalStateFilter} onValueChange={setFederalStateFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Federal State" />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  <SelectItem value="all">All Federal States</SelectItem>
                  {federalStateOptions.map((key) => (
                    <SelectItem key={key} value={key}>
                      {SOMALI_REGION_CONFIG[key]?.label ?? key}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {!isModeratorOnly && (
              <Select value={regionFilter} onValueChange={handleRegionFilterChange}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Region" />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  <SelectItem value="all">All Regions</SelectItem>
                  {regionOptions.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {!isModeratorOnly && (
              <Select value={cityFilter} onValueChange={setCityFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="City" />
                </SelectTrigger>
                <SelectContent className="bg-background z-50">
                  <SelectItem value="all">All Cities</SelectItem>
                  {cityOptions.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v as "all" | "active" | "inactive")}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="bg-background z-50">
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                <X className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
          </div>
          {!isLoading && (
            <p className="text-sm text-muted-foreground mt-3">
              Showing {filteredStations?.length ?? 0} of {stations?.length ?? 0} polling stations
            </p>
          )}
        </div>

        {/* Table */}
        <div className="bg-card rounded-lg border border-border">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredStations?.length === 0 ? (
            <div className="text-center py-12">
              <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium text-foreground">No polling stations found</p>
              <p className="text-muted-foreground mt-1">
                {hasActiveFilters ? "Try adjusting your search or filters" : "Add your first polling station"}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Federal State</TableHead>
                  <TableHead>Region</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Hours</TableHead>
                  <TableHead>Capacity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStations?.map((station) => (
                  <TableRow key={station.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <MapPin className="h-4 w-4 text-primary" />
                        </div>
                        <span className="font-medium">{station.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground max-w-[200px] truncate">
                      {station.address}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {station.federal_state
                          ? SOMALI_REGION_CONFIG[station.federal_state]?.label ?? station.federal_state
                          : "—"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{station.region || "—"}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {station.city || "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {station.hours || "—"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          station.capacity === "Low"
                            ? "default"
                            : station.capacity === "Medium"
                            ? "secondary"
                            : "outline"
                        }
                        className={
                          station.capacity === "Low"
                            ? "bg-success/20 text-success"
                            : station.capacity === "High"
                            ? "bg-destructive/20 text-destructive"
                            : ""
                        }
                      >
                        {station.capacity || "—"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={station.is_active ? "default" : "outline"}>
                        {station.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {(!isModeratorOnly || station.created_by === user?.id) ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-background z-50">
                            <DropdownMenuItem onClick={() => handleOpenEdit(station)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                toggleActiveMutation.mutate({
                                  id: station.id,
                                  isActive: station.is_active ?? false,
                                })
                              }
                            >
                              {station.is_active ? (
                                <>
                                  <X className="h-4 w-4 mr-2" />
                                  Deactivate
                                </>
                              ) : (
                                <>
                                  <Check className="h-4 w-4 mr-2" />
                                  Activate
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => setDeleteStation(station)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : (
                        <span className="text-xs text-muted-foreground">View only</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editingStation ? "Edit Polling Station" : "Add Polling Station"}
            </DialogTitle>
            <DialogDescription>
              {editingStation
                ? "Update the polling station details"
                : "Enter the details for the new polling station"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Station Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Central Community Center"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="address">Address *</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="123 Main Street, District 1"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="federal_state">Federal State</Label>
                <Select
                  value={formData.federal_state || FEDERAL_STATE_NONE}
                  onValueChange={(value) =>
                    setFormData({ ...formData, federal_state: value === FEDERAL_STATE_NONE ? "" : value })
                  }
                  disabled={isModeratorOnly}
                >
                  <SelectTrigger id="federal_state">
                    <SelectValue placeholder="Select federal state" />
                  </SelectTrigger>
                  <SelectContent className="bg-background z-50">
                    {!isModeratorOnly && <SelectItem value={FEDERAL_STATE_NONE}>Unspecified</SelectItem>}
                    {Object.entries(SOMALI_REGION_CONFIG)
                      .filter(([key]) => !isModeratorOnly || key === moderatorFederalState)
                      .map(([key, config]) => (
                        <SelectItem key={key} value={key}>
                          {config.label}
                        </SelectItem>
                      ))}
                    {formData.federal_state && !SOMALI_REGION_CONFIG[formData.federal_state] && (
                      <SelectItem value={formData.federal_state} disabled>
                        Legacy: {formData.federal_state}
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                {isModeratorOnly && (
                  <p className="text-xs text-muted-foreground">
                    Locked to your assigned federal state.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="region">Region</Label>
                  {isModeratorOnly ? (
                    <>
                      <Select
                        value={formData.region || "__none__"}
                        onValueChange={(value) =>
                          setFormData({ ...formData, region: value === "__none__" ? "" : value, city: "" })
                        }
                        disabled={scopedRegionOptions.length === 1}
                      >
                        <SelectTrigger id="region">
                          <SelectValue placeholder="Select region" />
                        </SelectTrigger>
                        <SelectContent className="bg-background z-50">
                          <SelectItem value="__none__">Unspecified</SelectItem>
                          {scopedRegionOptions.map((r) => (
                            <SelectItem key={r} value={r}>
                              {r}
                            </SelectItem>
                          ))}
                          {formData.region && !scopedRegionOptions.includes(formData.region) && (
                            <SelectItem value={formData.region}>{formData.region}</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      {scopedRegionOptions.length === 1 && (
                        <p className="text-xs text-muted-foreground">
                          Locked to your assigned region.
                        </p>
                      )}
                    </>
                  ) : (
                    <Input
                      id="region"
                      value={formData.region}
                      onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                      placeholder="e.g. Banadir, Puntland"
                    />
                  )}
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="city">City</Label>
                  {isModeratorOnly ? (
                    <>
                      <Select
                        value={formData.city || "__none__"}
                        onValueChange={(value) =>
                          setFormData({ ...formData, city: value === "__none__" ? "" : value })
                        }
                        disabled={scopedCityOptions.length === 1}
                      >
                        <SelectTrigger id="city">
                          <SelectValue placeholder="Select city" />
                        </SelectTrigger>
                        <SelectContent className="bg-background z-50">
                          <SelectItem value="__none__">Unspecified</SelectItem>
                          {scopedCityOptions.map((c) => (
                            <SelectItem key={c} value={c}>
                              {c}
                            </SelectItem>
                          ))}
                          {formData.city && !scopedCityOptions.includes(formData.city) && (
                            <SelectItem value={formData.city}>{formData.city}</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      {scopedCityOptions.length === 1 && (
                        <p className="text-xs text-muted-foreground">
                          Locked to your assigned city.
                        </p>
                      )}
                    </>
                  ) : (
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="e.g. Mogadishu, Garowe"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="latitude">Latitude</Label>
                  <Input
                    id="latitude"
                    type="number"
                    step="any"
                    value={formData.latitude}
                    onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                    placeholder="e.g. 2.0469"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="longitude">Longitude</Label>
                  <Input
                    id="longitude"
                    type="number"
                    step="any"
                    value={formData.longitude}
                    onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                    placeholder="e.g. 45.3182"
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label>GPS Location</Label>
                {formData.latitude && formData.longitude ? (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-success/10 border border-success/20">
                    <MapPinned className="h-4 w-4 text-success shrink-0" />
                    <div className="flex-1 text-sm">
                      <p className="font-medium text-success">Location Captured</p>
                      <p className="text-muted-foreground text-xs">
                        {formData.latitude}, {formData.longitude}
                      </p>
                    </div>
                    <Button type="button" variant="ghost" size="sm" onClick={clearLocation}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Button type="button" variant="outline" onClick={handleGetLocation} disabled={isGettingLocation} className="w-full">
                      {isGettingLocation ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Getting location...
                        </>
                      ) : (
                        <>
                          <Navigation className="h-4 w-4 mr-2" />
                          Use Current Location
                        </>
                      )}
                    </Button>
                    {locationError && <p className="text-sm text-destructive">{locationError}</p>}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="capacity">Capacity</Label>
                  <Select
                    value={formData.capacity}
                    onValueChange={(value) => setFormData({ ...formData, capacity: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select capacity" />
                    </SelectTrigger>
                    <SelectContent>
                      {capacityOptions.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="hours">Operating Hours</Label>
                  <Input
                    id="hours"
                    value={formData.hours}
                    onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                    placeholder="6:00 AM - 8:00 PM"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="registered">Registered</Label>
                  <Input
                    id="registered"
                    type="number"
                    min={0}
                    value={formData.registered}
                    onChange={(e) => setFormData({ ...formData, registered: e.target.value })}
                    placeholder="e.g. 500"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="voted">Voted</Label>
                  <Input
                    id="voted"
                    type="number"
                    min={0}
                    value={formData.voted}
                    onChange={(e) => setFormData({ ...formData, voted: e.target.value })}
                    placeholder="e.g. 320"
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+252 123 456 789"
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <Label>Active Status</Label>
                  <p className="text-xs text-muted-foreground">
                    Only active stations are shown publicly
                  </p>
                </div>
                <Switch
                  checked={formData.is_active}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, is_active: checked })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseForm}>
                Cancel
              </Button>
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {editingStation ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteStation} onOpenChange={() => setDeleteStation(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Polling Station</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteStation?.name}"? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteStation && deleteMutation.mutate(deleteStation.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* CSV Import Dialog */}
      <CSVImportDialog
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        onImport={(stations) => bulkImportMutation.mutate(stations)}
        isImporting={bulkImportMutation.isPending}
      />
    </AdminLayout>
  );
}
