import { useEffect, useState, useCallback, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  MapPin,
  BarChart3,
  Gauge,
  X,
  Map,
  BarChart2,
  Printer,
  FileDown,
  Image as ImageIcon,
  FileSpreadsheet,
  ChevronDown,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { exportCSV, exportPNG, printDashboard } from "@/lib/exportDashboard";
import {
  exportFullDashboardExcel,
  exportTrendExcel,
  exportStatusExcel,
  exportTypeExcel,
  exportPriorityExcel,
  exportRegionExcel,
} from "@/lib/exportExcel";
import { exportFullDashboardExcelWithCharts } from "@/lib/exportExcelWithCharts";
import { useHeaderSettings } from "@/hooks/useSiteSettings";
import { subDays, startOfDay, endOfDay, isWithinInterval } from "date-fns";
import { formatDistanceToNow } from "date-fns";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusChart } from "@/components/admin/charts/StatusChart";
import { TypeChart } from "@/components/admin/charts/TypeChart";
import { RegionChart } from "@/components/admin/charts/RegionChart";
import { TrendChart } from "@/components/admin/charts/TrendChart";
import { PriorityChart } from "@/components/admin/charts/PriorityChart";
import { AnimatedStatCard } from "@/components/admin/dashboard/AnimatedStatCard";
import { DashboardDateFilter, DateRangePreset } from "@/components/admin/dashboard/DashboardDateFilter";
import { DashboardActions, AutoRefreshInterval } from "@/components/admin/dashboard/DashboardActions";
import { DashboardMapWidget } from "@/components/admin/dashboard/DashboardMapWidget";
import { ChartExcelButton } from "@/components/admin/charts/ChartExcelButton";
import type { Database } from "@/integrations/supabase/types";

type IncidentType = Database["public"]["Enums"]["incident_type"];
type IncidentStatus = Database["public"]["Enums"]["incident_status"];

interface Incident {
  id: string;
  title: string;
  tracking_code: string;
  location: string;
  status: IncidentStatus;
  incident_type: IncidentType;
  priority: string | null;
  region: string | null;
  created_at: string;
  description: string;
  latitude: number | null;
  longitude: number | null;
}

interface StatusCount {
  status: IncidentStatus;
  count: number;
}

interface TypeCount {
  type: IncidentType;
  count: number;
}

interface RegionCount {
  region: string;
  count: number;
}

interface PriorityCount {
  priority: string;
  count: number;
}

interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

interface ActiveFilters {
  status: IncidentStatus | null;
  type: IncidentType | null;
  priority: string | null;
  region: string | null;
}

import {
  INCIDENT_STATUS_CONFIG,
  INCIDENT_PRIORITY_CONFIG,
} from "@/lib/incidentBadges";

const statusIcons: Record<IncidentStatus, typeof FileText> = {
  submitted: FileText,
  verified: CheckCircle2,
  assigned: Clock,
  investigating: AlertTriangle,
  resolved: CheckCircle2,
  closed: CheckCircle2,
};

const statusConfig: Record<IncidentStatus, { label: string; color: string; icon: typeof FileText }> = Object.fromEntries(
  (Object.keys(INCIDENT_STATUS_CONFIG) as IncidentStatus[]).map((k) => [
    k,
    { ...INCIDENT_STATUS_CONFIG[k], icon: statusIcons[k] },
  ])
) as Record<IncidentStatus, { label: string; color: string; icon: typeof FileText }>;

const priorityColors: Record<string, string> = Object.fromEntries(
  Object.entries(INCIDENT_PRIORITY_CONFIG).map(([k, v]) => [k, v.color])
);

function getDateRangeFromPreset(preset: DateRangePreset): DateRange {
  const today = new Date();
  switch (preset) {
    case "today":
      return { from: startOfDay(today), to: endOfDay(today) };
    case "7days":
      return { from: startOfDay(subDays(today, 7)), to: endOfDay(today) };
    case "30days":
      return { from: startOfDay(subDays(today, 30)), to: endOfDay(today) };
    case "90days":
      return { from: startOfDay(subDays(today, 90)), to: endOfDay(today) };
    case "all":
    default:
      return { from: undefined, to: undefined };
  }
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { isViewer } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [allIncidents, setAllIncidents] = useState<Incident[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filter states
  const [datePreset, setDatePreset] = useState<DateRangePreset>("30days");
  const [customDateRange, setCustomDateRange] = useState<DateRange>({ from: undefined, to: undefined });
  const [autoRefreshInterval, setAutoRefreshInterval] = useState<AutoRefreshInterval>("off");
  const [showMapWidget, setShowMapWidget] = useState(false);
  const [activeFilters, setActiveFilters] = useState<ActiveFilters>({
    status: null,
    type: null,
    priority: null,
    region: null,
  });

  const [landscapePrint, setLandscapePrint] = useState(false);
  const { data: headerSettings } = useHeaderSettings();
  const logoUrl = headerSettings?.logo_url || null;
  const logoText = headerSettings?.logo_text || "Doorasho Kaab";

  // Fetch data
  const fetchDashboardData = useCallback(async () => {
    try {
      setIsRefreshing(true);
      const { data: incidents, error } = await supabase
        .from("incidents")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (incidents) {
        setAllIncidents(incidents as Incident[]);
        setLastUpdated(new Date());
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Auto-refresh
  useEffect(() => {
    if (autoRefreshInterval === "off") return;

    const intervalMs = {
      "30s": 30000,
      "1m": 60000,
      "5m": 300000,
    }[autoRefreshInterval];

    const interval = setInterval(fetchDashboardData, intervalMs);
    return () => clearInterval(interval);
  }, [autoRefreshInterval, fetchDashboardData]);

  // Compute date range
  const effectiveDateRange = useMemo(() => {
    if (datePreset === "custom") {
      return customDateRange;
    }
    return getDateRangeFromPreset(datePreset);
  }, [datePreset, customDateRange]);

  // Filter incidents by date range
  const dateFilteredIncidents = useMemo(() => {
    if (!effectiveDateRange.from && !effectiveDateRange.to) {
      return allIncidents;
    }

    return allIncidents.filter((incident) => {
      const incidentDate = new Date(incident.created_at);
      if (effectiveDateRange.from && effectiveDateRange.to) {
        return isWithinInterval(incidentDate, {
          start: effectiveDateRange.from,
          end: effectiveDateRange.to,
        });
      }
      return true;
    });
  }, [allIncidents, effectiveDateRange]);

  // Apply chart filters
  const filteredIncidents = useMemo(() => {
    return dateFilteredIncidents.filter((incident) => {
      if (activeFilters.status && incident.status !== activeFilters.status) return false;
      if (activeFilters.type && incident.incident_type !== activeFilters.type) return false;
      if (activeFilters.priority && incident.priority !== activeFilters.priority) return false;
      if (activeFilters.region && incident.region !== activeFilters.region) return false;
      return true;
    });
  }, [dateFilteredIncidents, activeFilters]);

  // Compute stats from filtered data
  const totalIncidents = filteredIncidents.length;
  const recentIncidents = filteredIncidents.slice(0, 5);

  const statusCounts = useMemo((): StatusCount[] => {
    const counts: Record<IncidentStatus, number> = {
      submitted: 0,
      verified: 0,
      assigned: 0,
      investigating: 0,
      resolved: 0,
      closed: 0,
    };
    filteredIncidents.forEach((i) => counts[i.status]++);
    return Object.entries(counts).map(([status, count]) => ({
      status: status as IncidentStatus,
      count,
    }));
  }, [filteredIncidents]);

  const typeCounts = useMemo((): TypeCount[] => {
    const counts: Record<IncidentType, number> = {
      voter_intimidation: 0,
      ballot_tampering: 0,
      polling_station_issues: 0,
      registration_problems: 0,
      campaign_violations: 0,
      accessibility_issues: 0,
      other: 0,
    };
    filteredIncidents.forEach((i) => counts[i.incident_type]++);
    return Object.entries(counts).map(([type, count]) => ({
      type: type as IncidentType,
      count,
    }));
  }, [filteredIncidents]);

  const regionCounts = useMemo((): RegionCount[] => {
    const counts: Record<string, number> = {};
    filteredIncidents.forEach((i) => {
      if (i.region) {
        counts[i.region] = (counts[i.region] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([region, count]) => ({ region, count }));
  }, [filteredIncidents]);

  const priorityCounts = useMemo((): PriorityCount[] => {
    const counts: Record<string, number> = { low: 0, medium: 0, high: 0, critical: 0 };
    filteredIncidents.forEach((i) => {
      if (i.priority) {
        counts[i.priority] = (counts[i.priority] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([priority, count]) => ({ priority, count }));
  }, [filteredIncidents]);

  const activeIncidents = statusCounts
    .filter((s) => !["resolved", "closed"].includes(s.status))
    .reduce((acc, s) => acc + s.count, 0);

  const resolvedCount = statusCounts.find((s) => s.status === "resolved")?.count || 0;
  const pendingCount = statusCounts.find((s) => s.status === "submitted")?.count || 0;

  // Check if any filters are active
  const hasActiveFilters = Object.values(activeFilters).some((v) => v !== null);

  const clearAllFilters = () => {
    setActiveFilters({ status: null, type: null, priority: null, region: null });
  };

  // Stat card click handlers
  const handleStatClick = (filter: string) => {
    navigate(`/admin/incidents?filter=${filter}`);
  };

  // Export handlers
  const handleExportCSV = () => {
    const rows = filteredIncidents.map((i) => ({
      tracking_code: i.tracking_code,
      title: i.title,
      status: i.status,
      type: i.incident_type,
      priority: i.priority || "",
      region: i.region || "",
      location: i.location,
      created_at: new Date(i.created_at).toISOString(),
    }));
    const stamp = new Date().toISOString().slice(0, 10);
    exportCSV(rows, `incidents-${stamp}.csv`);
  };

  const handleExportPNG = async () => {
    const stamp = new Date().toISOString().slice(0, 10);
    await exportPNG("dashboard-print-area", `dashboard-${stamp}.png`);
  };

  const handlePrint = () => {
    printDashboard({ landscape: landscapePrint });
  };

  const handleExportFullExcel = () => {
    exportFullDashboardExcel({
      incidents: filteredIncidents,
      status: statusCounts,
      type: typeCounts,
      priority: priorityCounts,
      region: regionCounts,
      trendDays: 30,
      reportTitle: `${logoText} — Incident Dashboard Report`,
      filtersSummary: {
        "Date range": effectiveDateRange.from && effectiveDateRange.to
          ? `${effectiveDateRange.from.toLocaleDateString()} – ${effectiveDateRange.to.toLocaleDateString()}`
          : "All time",
        "Status filter": activeFilters.status ?? "—",
        "Type filter": activeFilters.type ?? "—",
        "Priority filter": activeFilters.priority ?? "—",
        "Region filter": activeFilters.region ?? "—",
      },
    });
  };

  const handleExportFullExcelWithCharts = async () => {
    await exportFullDashboardExcelWithCharts({
      incidents: filteredIncidents,
      status: statusCounts,
      type: typeCounts,
      priority: priorityCounts,
      region: regionCounts,
      trendDays: 30,
      reportTitle: `${logoText} — Incident Dashboard Report`,
      logoUrl,
      filtersSummary: {
        "Date range": effectiveDateRange.from && effectiveDateRange.to
          ? `${effectiveDateRange.from.toLocaleDateString()} – ${effectiveDateRange.to.toLocaleDateString()}`
          : "All time",
        "Status filter": activeFilters.status ?? "—",
        "Type filter": activeFilters.type ?? "—",
        "Priority filter": activeFilters.priority ?? "—",
        "Region filter": activeFilters.region ?? "—",
      },
      charts: [
        { id: "chart-trend", title: "Incident Trend (Last 30 Days)" },
        { id: "chart-status", title: "Status Distribution" },
        { id: "chart-type", title: "Incidents by Type" },
        { id: "chart-priority", title: "Incidents by Priority" },
      ],
    });
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 no-print"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
              <p className="text-muted-foreground mt-1">
                Overview of incident reports and case management
              </p>
              {isViewer && !isLoading && (
                <Link to="/admin/incidents" className="inline-block mt-2">
                  <Badge
                    variant="secondary"
                    className="gap-1.5 bg-primary/10 text-primary hover:bg-primary/20 border-primary/20 cursor-pointer"
                  >
                    <FileText className="h-3 w-3" />
                    {allIncidents.length} {allIncidents.length === 1 ? "case" : "cases"} assigned to you
                  </Badge>
                </Link>
              )}
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <DashboardDateFilter
                selectedPreset={datePreset}
                customRange={customDateRange}
                onPresetChange={setDatePreset}
                onCustomRangeChange={setCustomDateRange}
              />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2 h-9">
                    <Printer className="h-4 w-4" />
                    Export
                    <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Export Dashboard</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handlePrint} className="gap-2">
                    <Printer className="h-4 w-4" /> Print Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handlePrint} className="gap-2">
                    <FileDown className="h-4 w-4" /> Save as PDF
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportPNG} className="gap-2">
                    <ImageIcon className="h-4 w-4" /> Export as PNG
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportCSV} className="gap-2">
                    <FileSpreadsheet className="h-4 w-4" /> Export Incidents CSV
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportFullExcel} className="gap-2">
                    <FileSpreadsheet className="h-4 w-4" /> Export Full Dashboard (Excel)
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportFullExcelWithCharts} className="gap-2">
                    <FileSpreadsheet className="h-4 w-4" /> Export Excel + Chart View
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuCheckboxItem
                    checked={landscapePrint}
                    onCheckedChange={setLandscapePrint}
                  >
                    Landscape orientation
                  </DropdownMenuCheckboxItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="dashboard-actions-bar">
            <DashboardActions
              lastUpdated={lastUpdated}
              isRefreshing={isRefreshing}
              autoRefreshInterval={autoRefreshInterval}
              onRefresh={fetchDashboardData}
              onAutoRefreshChange={setAutoRefreshInterval}
            />
          </div>
        </motion.div>

        {/* Print-only report header */}
        <div className="print-only mb-6">
          <div style={{ display: "flex", alignItems: "center", gap: 16, borderBottom: "2px solid #111", paddingBottom: 12, marginBottom: 16 }}>
            {logoUrl && (
              <img src={logoUrl} alt={logoText} style={{ height: 48, width: "auto" }} />
            )}
            <div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{logoText} — Incident Dashboard Report</div>
              <div style={{ fontSize: 12, color: "#444" }}>
                Generated: {new Date().toLocaleString()}
                {effectiveDateRange.from && effectiveDateRange.to && (
                  <>
                    {" · Range: "}
                    {effectiveDateRange.from.toLocaleDateString()} – {effectiveDateRange.to.toLocaleDateString()}
                  </>
                )}
                {" · "}Total: {filteredIncidents.length}
              </div>
            </div>
          </div>
        </div>

        <div id="dashboard-print-area" className="print-area">

        {/* Active Filters Indicator */}
        <AnimatePresence>
          {hasActiveFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 no-print"
            >
              <div className="flex items-center gap-2 p-3 bg-primary/5 border border-primary/20 rounded-lg">
                <span className="text-sm text-muted-foreground">
                  Showing {filteredIncidents.length} of {dateFilteredIncidents.length} incidents
                </span>
                <div className="flex items-center gap-2 ml-auto">
                  {activeFilters.status && (
                    <Badge variant="secondary" className="gap-1">
                      Status: {statusConfig[activeFilters.status].label}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => setActiveFilters((f) => ({ ...f, status: null }))}
                      />
                    </Badge>
                  )}
                  {activeFilters.type && (
                    <Badge variant="secondary" className="gap-1">
                      Type: {activeFilters.type.replace(/_/g, " ")}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => setActiveFilters((f) => ({ ...f, type: null }))}
                      />
                    </Badge>
                  )}
                  {activeFilters.priority && (
                    <Badge variant="secondary" className="gap-1">
                      Priority: {activeFilters.priority}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => setActiveFilters((f) => ({ ...f, priority: null }))}
                      />
                    </Badge>
                  )}
                  {activeFilters.region && (
                    <Badge variant="secondary" className="gap-1">
                      Region: {activeFilters.region}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => setActiveFilters((f) => ({ ...f, region: null }))}
                      />
                    </Badge>
                  )}
                  <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                    Clear all
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {isLoading ? (
            <>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="card-elevated p-6">
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-8 w-16" />
                </div>
              ))}
            </>
          ) : (
            <>
              <AnimatedStatCard
                title="Total Incidents"
                value={totalIncidents}
                icon={FileText}
                iconBgColor="bg-primary/10"
                iconColor="text-primary"
                onClick={() => handleStatClick("all")}
                delay={0}
              />
              <AnimatedStatCard
                title="Active Cases"
                value={activeIncidents}
                icon={Clock}
                iconBgColor="bg-amber-100"
                iconColor="text-amber-600"
                onClick={() => handleStatClick("active")}
                delay={1}
              />
              <AnimatedStatCard
                title="Resolved"
                value={resolvedCount}
                icon={CheckCircle2}
                iconBgColor="bg-green-100"
                iconColor="text-green-600"
                onClick={() => handleStatClick("resolved")}
                delay={2}
              />
              <AnimatedStatCard
                title="Pending Review"
                value={pendingCount}
                icon={AlertTriangle}
                iconBgColor="bg-slate-100"
                iconColor="text-slate-600"
                onClick={() => handleStatClick("pending")}
                delay={3}
              />
            </>
          )}
        </div>

        {/* Analytics Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Incident Trend Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card-elevated p-6"
            id="chart-trend"
          >
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Incident Trend (Last 30 Days)
              <span className="ml-auto">
                <ChartExcelButton onClick={() => exportTrendExcel(filteredIncidents, 30)} />
              </span>
            </h2>
            {isLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <TrendChart incidents={filteredIncidents} days={30} />
            )}
          </motion.div>

          {/* Status Distribution Pie Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="card-elevated p-6"
            id="chart-status"
          >
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Status Distribution
              <span className="text-xs text-muted-foreground font-normal ml-auto">
                Click to filter
              </span>
              <ChartExcelButton onClick={() => exportStatusExcel(statusCounts)} />
            </h2>
            {isLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <StatusChart
                data={statusCounts}
                selectedStatus={activeFilters.status}
                onStatusClick={(status) =>
                  setActiveFilters((f) => ({ ...f, status }))
                }
              />
            )}
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Incidents by Type */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="card-elevated p-6"
            id="chart-type"
          >
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-primary" />
              Incidents by Type
              <span className="text-xs text-muted-foreground font-normal ml-auto">
                Click to filter
              </span>
              <ChartExcelButton onClick={() => exportTypeExcel(typeCounts)} />
            </h2>
            {isLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <TypeChart
                data={typeCounts}
                selectedType={activeFilters.type}
                onTypeClick={(type) =>
                  setActiveFilters((f) => ({ ...f, type }))
                }
              />
            )}
          </motion.div>

          {/* Incidents by Priority */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="card-elevated p-6"
            id="chart-priority"
          >
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Gauge className="h-5 w-5 text-primary" />
              Incidents by Priority
              <span className="text-xs text-muted-foreground font-normal ml-auto">
                Click to filter
              </span>
              <ChartExcelButton onClick={() => exportPriorityExcel(priorityCounts)} />
            </h2>
            {isLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : (
              <PriorityChart
                data={priorityCounts}
                selectedPriority={activeFilters.priority}
                onPriorityClick={(priority) =>
                  setActiveFilters((f) => ({ ...f, priority }))
                }
              />
            )}
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Incidents by Region OR Map Widget */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="card-elevated p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-foreground flex items-center gap-2">
                {showMapWidget ? (
                  <>
                    <Map className="h-5 w-5 text-primary" />
                    Incident Locations
                  </>
                ) : (
                  <>
                    <MapPin className="h-5 w-5 text-primary" />
                    Incidents by Region
                  </>
                )}
              </h2>
              <div className="flex items-center gap-1">
                {!showMapWidget && (
                  <ChartExcelButton onClick={() => exportRegionExcel(regionCounts)} />
                )}
              <Tabs
                value={showMapWidget ? "map" : "chart"}
                onValueChange={(v) => setShowMapWidget(v === "map")}
              >
                <TabsList className="h-8">
                  <TabsTrigger value="chart" className="h-7 px-3 text-xs gap-1">
                    <BarChart2 className="h-3.5 w-3.5" />
                    Chart
                  </TabsTrigger>
                  <TabsTrigger value="map" className="h-7 px-3 text-xs gap-1">
                    <Map className="h-3.5 w-3.5" />
                    Map
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              </div>
            </div>
            {isLoading ? (
              <Skeleton className="h-[300px] w-full" />
            ) : showMapWidget ? (
              <div className="h-[300px]">
                <DashboardMapWidget
                  incidents={filteredIncidents}
                  onExpandClick={() => navigate("/admin/incidents?view=map")}
                />
              </div>
            ) : (
              <RegionChart
                data={regionCounts}
                selectedRegion={activeFilters.region}
                onRegionClick={(region) =>
                  setActiveFilters((f) => ({ ...f, region }))
                }
              />
            )}
          </motion.div>
        </div>

        {/* Status Breakdown & Recent Incidents */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="card-elevated p-6"
          >
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Status Breakdown
            </h2>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {statusCounts.map(({ status, count }) => {
                  const config = statusConfig[status];
                  const percentage = totalIncidents > 0 ? (count / totalIncidents) * 100 : 0;

                  return (
                    <motion.div
                      key={status}
                      className="flex items-center gap-3 cursor-pointer group"
                      whileHover={{ x: 4 }}
                      onClick={() =>
                        setActiveFilters((f) => ({
                          ...f,
                          status: f.status === status ? null : status,
                        }))
                      }
                    >
                      <div
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${config.color} ${
                          activeFilters.status === status
                            ? "ring-2 ring-primary ring-offset-2"
                            : ""
                        }`}
                      >
                        {config.label}
                      </div>
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-primary rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 0.8, delay: 0.1 }}
                        />
                      </div>
                      <span className="text-sm font-medium text-foreground w-8 text-right">
                        {count}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>

          {/* Recent Incidents */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="card-elevated p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-foreground">Recent Incidents</h2>
              <Link
                to="/admin/incidents"
                className="text-sm text-primary hover:underline flex items-center gap-1"
              >
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : recentIncidents.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">
                No incidents reported yet
              </p>
            ) : (
              <div className="space-y-3">
                {recentIncidents.map((incident, index) => (
                  <motion.div
                    key={incident.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                  >
                    <Link
                      to={`/admin/incidents/${incident.id}`}
                      className="block p-3 rounded-lg border border-border hover:bg-muted/50 transition-all hover:shadow-sm group"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                            {incident.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-xs text-muted-foreground">
                              {incident.tracking_code}
                            </p>
                            {incident.priority && (
                              <Badge
                                variant="outline"
                                className={`text-xs ${priorityColors[incident.priority] || ""}`}
                              >
                                {incident.priority}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatDistanceToNow(new Date(incident.created_at), {
                              addSuffix: true,
                            })}
                          </p>
                        </div>
                        <div
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            statusConfig[incident.status].color
                          }`}
                        >
                          {statusConfig[incident.status].label}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
        </div>
      </div>
    </AdminLayout>
  );
}
