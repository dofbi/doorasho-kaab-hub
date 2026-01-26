import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";
import { MapPin, Calendar, AlertTriangle, ExternalLink, Layers, Flame, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { format, subDays, isAfter, isBefore, startOfDay, endOfDay } from "date-fns";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import type { Database } from "@/integrations/supabase/types";
import type { DateRange } from "react-day-picker";

// Extend L with heat layer
declare module "leaflet" {
  function heatLayer(
    latlngs: Array<[number, number, number?]>,
    options?: {
      minOpacity?: number;
      maxZoom?: number;
      max?: number;
      radius?: number;
      blur?: number;
      gradient?: { [key: number]: string };
    }
  ): L.Layer;
}

// Fix for default marker icons in Leaflet with Vite
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

type Incident = Database["public"]["Tables"]["incidents"]["Row"];
type IncidentStatus = Database["public"]["Enums"]["incident_status"];

const statusConfig: Record<IncidentStatus, { label: string; color: string }> = {
  submitted: { label: "Submitted", color: "bg-slate-100 text-slate-700" },
  verified: { label: "Verified", color: "bg-blue-100 text-blue-700" },
  assigned: { label: "Assigned", color: "bg-purple-100 text-purple-700" },
  investigating: { label: "Investigating", color: "bg-amber-100 text-amber-700" },
  resolved: { label: "Resolved", color: "bg-green-100 text-green-700" },
  closed: { label: "Closed", color: "bg-gray-100 text-gray-600" },
};

const incidentTypeLabels: Record<string, string> = {
  voter_intimidation: "Voter Intimidation",
  ballot_tampering: "Ballot Tampering",
  polling_station_issues: "Polling Station Issues",
  registration_problems: "Registration Problems",
  campaign_violations: "Campaign Violations",
  accessibility_issues: "Accessibility Issues",
  other: "Other",
};

const priorityColors: Record<string, string> = {
  low: "#22c55e",      // green
  medium: "#eab308",   // yellow
  high: "#f97316",     // orange
  critical: "#ef4444", // red
};

const priorityWeights: Record<string, number> = {
  low: 0.3,
  medium: 0.5,
  high: 0.8,
  critical: 1.0,
};

// Custom cluster icon
const createClusterCustomIcon = (cluster: { getChildCount: () => number }) => {
  const count = cluster.getChildCount();
  let size = "small";
  let dimensions = 36;
  
  if (count >= 10 && count < 50) {
    size = "medium";
    dimensions = 44;
  } else if (count >= 50) {
    size = "large";
    dimensions = 52;
  }

  return L.divIcon({
    html: `<div class="cluster-icon cluster-icon-${size}">${count}</div>`,
    className: "custom-cluster-marker",
    iconSize: L.point(dimensions, dimensions, true),
  });
};

// Custom marker icon based on priority
const createIncidentIcon = (priority: string | null) => {
  const color = priorityColors[priority || "medium"] || priorityColors.medium;
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="
        background-color: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 2px 5px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <svg 
          style="transform: rotate(45deg); width: 16px; height: 16px; color: white;"
          xmlns="http://www.w3.org/2000/svg" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          stroke-width="2"
        >
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          <line x1="12" y1="9" x2="12" y2="13"/>
          <line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

interface IncidentMapProps {
  incidents: Incident[];
  selectedIncident?: Incident | null;
  onIncidentSelect?: (incident: Incident) => void;
}

// Heatmap layer component
function HeatmapLayer({ incidents }: { incidents: Incident[] }) {
  const map = useMap();
  const heatLayerRef = useRef<L.Layer | null>(null);

  useEffect(() => {
    // Remove existing heat layer
    if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current);
    }

    // Create heat data points with intensity based on priority
    const heatData: [number, number, number][] = incidents
      .filter((inc) => inc.latitude !== null && inc.longitude !== null)
      .map((inc) => [
        Number(inc.latitude),
        Number(inc.longitude),
        priorityWeights[inc.priority || "medium"] || 0.5,
      ]);

    if (heatData.length > 0) {
      heatLayerRef.current = L.heatLayer(heatData, {
        radius: 35,
        blur: 25,
        maxZoom: 12,
        max: 1.0,
        gradient: {
          0.0: "#22c55e", // green - low density
          0.3: "#84cc16", // lime
          0.5: "#eab308", // yellow - medium density
          0.7: "#f97316", // orange
          1.0: "#ef4444", // red - high density / critical
        },
      });
      heatLayerRef.current.addTo(map);
    }

    return () => {
      if (heatLayerRef.current) {
        map.removeLayer(heatLayerRef.current);
      }
    };
  }, [incidents, map]);

  return null;
}

// Component to handle map centering when an incident is selected
function MapController({ selectedIncident }: { selectedIncident?: Incident | null }) {
  const map = useMap();
  
  useEffect(() => {
    if (selectedIncident?.latitude && selectedIncident?.longitude) {
      map.flyTo(
        [Number(selectedIncident.latitude), Number(selectedIncident.longitude)], 
        15, 
        { duration: 0.5 }
      );
    }
  }, [selectedIncident, map]);
  
  return null;
}

type TimeRange = "all" | "7d" | "30d" | "90d" | "custom";

export function IncidentMap({ 
  incidents, 
  selectedIncident,
  onIncidentSelect 
}: IncidentMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const [layerMode, setLayerMode] = useState<"markers" | "heatmap">("markers");
  const [timeRange, setTimeRange] = useState<TimeRange>("all");
  const [customDateRange, setCustomDateRange] = useState<DateRange | undefined>();

  // Filter incidents by time range
  const getFilteredIncidents = () => {
    if (timeRange === "all") return incidents;
    
    const now = new Date();
    let startDate: Date;
    let endDate: Date = endOfDay(now);

    if (timeRange === "custom" && customDateRange?.from) {
      startDate = startOfDay(customDateRange.from);
      endDate = customDateRange.to ? endOfDay(customDateRange.to) : endOfDay(now);
    } else {
      const daysMap: Record<TimeRange, number> = {
        "7d": 7,
        "30d": 30,
        "90d": 90,
        all: 0,
        custom: 0,
      };
      startDate = startOfDay(subDays(now, daysMap[timeRange] || 30));
    }

    return incidents.filter((inc) => {
      const incidentDate = new Date(inc.created_at);
      return isAfter(incidentDate, startDate) && isBefore(incidentDate, endDate);
    });
  };

  const filteredIncidents = getFilteredIncidents();

  // Filter incidents with valid coordinates
  const mappableIncidents = filteredIncidents.filter(
    (inc) => inc.latitude !== null && inc.longitude !== null
  );

  // Calculate center from incidents or default to Somalia
  const center: [number, number] = mappableIncidents.length > 0
    ? [
        mappableIncidents.reduce((sum, inc) => sum + Number(inc.latitude || 0), 0) / mappableIncidents.length,
        mappableIncidents.reduce((sum, inc) => sum + Number(inc.longitude || 0), 0) / mappableIncidents.length,
      ]
    : [2.0469, 45.3182]; // Mogadishu default

  const timeRangeLabel = () => {
    switch (timeRange) {
      case "7d": return "Last 7 days";
      case "30d": return "Last 30 days";
      case "90d": return "Last 90 days";
      case "custom": 
        if (customDateRange?.from) {
          const from = format(customDateRange.from, "MMM d");
          const to = customDateRange.to ? format(customDateRange.to, "MMM d") : "Now";
          return `${from} - ${to}`;
        }
        return "Custom range";
      default: return "All time";
    }
  };

  if (mappableIncidents.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-muted/50 rounded-lg">
        <div className="text-center p-8">
          <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">
            No incidents with coordinates available.
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            GPS coordinates are captured when reporters enable location sharing.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={center}
        zoom={mappableIncidents.length === 1 ? 14 : 8}
        className="h-full w-full rounded-lg"
        ref={mapRef}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapController selectedIncident={selectedIncident} />
        
        {layerMode === "heatmap" && (
          <HeatmapLayer incidents={mappableIncidents} />
        )}

        {layerMode === "markers" && (
          <MarkerClusterGroup
            chunkedLoading
            iconCreateFunction={createClusterCustomIcon}
            maxClusterRadius={60}
            spiderfyOnMaxZoom={true}
            showCoverageOnHover={false}
            zoomToBoundsOnClick={true}
          >
            {mappableIncidents.map((incident) => (
              <Marker
                key={incident.id}
                position={[Number(incident.latitude!), Number(incident.longitude!)]}
                icon={createIncidentIcon(incident.priority)}
                eventHandlers={{
                  click: () => onIncidentSelect?.(incident),
                }}
              >
                <Popup>
                  <div className="min-w-[220px] p-1">
                    <div className="flex items-center gap-2 mb-2">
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
                    
                    <h4 className="font-semibold text-foreground text-base mb-2 line-clamp-2">
                      {incident.title}
                    </h4>
                    
                    <div className="space-y-1.5 text-sm mb-3">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>{incidentTypeLabels[incident.incident_type]}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        <span className="line-clamp-1">{incident.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{format(new Date(incident.created_at), "MMM d, yyyy")}</span>
                      </div>
                      {incident.priority && (
                        <div className="flex items-center gap-2">
                          <span 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: priorityColors[incident.priority] }}
                          />
                          <span className="capitalize">{incident.priority} Priority</span>
                        </div>
                      )}
                    </div>
                    
                    <Button 
                      size="sm" 
                      className="w-full"
                      asChild
                    >
                      <Link to={`/admin/incidents/${incident.id}`}>
                        <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                        View Details
                      </Link>
                    </Button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MarkerClusterGroup>
        )}
      </MapContainer>

      {/* Layer Toggle and Time Filter */}
      <div className="absolute top-4 left-4 z-[1000] flex flex-col gap-2">
        <Tabs value={layerMode} onValueChange={(v) => setLayerMode(v as "markers" | "heatmap")}>
          <TabsList className="bg-card/95 backdrop-blur-sm shadow-lg border border-border">
            <TabsTrigger value="markers" className="gap-1.5">
              <Layers className="h-4 w-4" />
              Markers
            </TabsTrigger>
            <TabsTrigger value="heatmap" className="gap-1.5">
              <Flame className="h-4 w-4" />
              Heatmap
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Time Range Filter */}
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={(v) => setTimeRange(v as TimeRange)}>
            <SelectTrigger className="w-[140px] bg-card/95 backdrop-blur-sm shadow-lg border-border">
              <CalendarDays className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Time range" />
            </SelectTrigger>
            <SelectContent className="bg-card border-border z-[1001]">
              <SelectItem value="all">All time</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="custom">Custom range</SelectItem>
            </SelectContent>
          </Select>

          {timeRange === "custom" && (
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "justify-start text-left font-normal bg-card/95 backdrop-blur-sm shadow-lg border-border",
                    !customDateRange?.from && "text-muted-foreground"
                  )}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  {customDateRange?.from ? (
                    customDateRange.to ? (
                      <>
                        {format(customDateRange.from, "MMM d")} - {format(customDateRange.to, "MMM d")}
                      </>
                    ) : (
                      format(customDateRange.from, "MMM d, yyyy")
                    )
                  ) : (
                    <span>Pick dates</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 z-[1001]" align="start">
                <CalendarComponent
                  mode="range"
                  selected={customDateRange}
                  onSelect={setCustomDateRange}
                  numberOfMonths={2}
                  disabled={(date) => date > new Date()}
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          )}
        </div>
      </div>
      
      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 z-[1000] bg-card/95 backdrop-blur-sm rounded-lg shadow-lg border border-border p-3 text-sm">
        <h4 className="font-semibold text-foreground mb-2 text-xs uppercase tracking-wide">Legend</h4>
        
        <div className="space-y-2">
          {layerMode === "heatmap" ? (
            <div>
              <p className="text-muted-foreground text-xs mb-1">Incident Density</p>
              <div className="flex items-center gap-1">
                <div 
                  className="h-3 w-24 rounded" 
                  style={{
                    background: "linear-gradient(to right, #22c55e, #84cc16, #eab308, #f97316, #ef4444)"
                  }}
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>Low</span>
                <span>High</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Intensity also reflects incident priority
              </p>
            </div>
          ) : (
            <>
              <div>
                <p className="text-muted-foreground text-xs mb-1">Incident Priority</p>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-green-500 border border-white shadow-sm" />
                    <span className="text-foreground">Low</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-yellow-500 border border-white shadow-sm" />
                    <span className="text-foreground">Medium</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-orange-500 border border-white shadow-sm" />
                    <span className="text-foreground">High</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-red-500 border border-white shadow-sm" />
                    <span className="text-foreground">Critical</span>
                  </div>
                </div>
              </div>
              
              <div className="border-t border-border pt-2">
                <p className="text-muted-foreground text-xs mb-1">Cluster Size</p>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-info border border-white shadow-sm" />
                    <span className="text-foreground">&lt; 10 incidents</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-warning border border-white shadow-sm" />
                    <span className="text-foreground">10-49 incidents</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-destructive border border-white shadow-sm" />
                    <span className="text-foreground">50+ incidents</span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Stats overlay */}
      <div className="absolute top-4 right-4 z-[1000] bg-card/95 backdrop-blur-sm rounded-lg shadow-lg border border-border p-3 text-sm">
        <p className="text-muted-foreground text-xs">Incidents on map</p>
        <p className="text-2xl font-bold text-foreground">{mappableIncidents.length}</p>
        <p className="text-xs text-muted-foreground">
          of {filteredIncidents.length} filtered
        </p>
        {timeRange !== "all" && (
          <p className="text-xs text-primary mt-1 font-medium">
            {timeRangeLabel()}
          </p>
        )}
      </div>
    </div>
  );
}