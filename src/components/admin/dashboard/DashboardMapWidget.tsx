import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, ExternalLink, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import type { Database } from "@/integrations/supabase/types";

// Fix for default marker icons in Leaflet with Vite
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

type IncidentStatus = Database["public"]["Enums"]["incident_status"];

interface Incident {
  id: string;
  title: string;
  tracking_code: string;
  location: string;
  status: IncidentStatus;
  priority: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
}

const statusConfig: Record<IncidentStatus, { label: string; color: string }> = {
  submitted: { label: "Submitted", color: "bg-slate-100 text-slate-700" },
  verified: { label: "Verified", color: "bg-blue-100 text-blue-700" },
  assigned: { label: "Assigned", color: "bg-purple-100 text-purple-700" },
  investigating: { label: "Investigating", color: "bg-amber-100 text-amber-700" },
  resolved: { label: "Resolved", color: "bg-green-100 text-green-700" },
  closed: { label: "Closed", color: "bg-gray-100 text-gray-600" },
};

const priorityColors: Record<string, string> = {
  low: "#22c55e",
  medium: "#eab308",
  high: "#f97316",
  critical: "#ef4444",
};

// Custom cluster icon
const createClusterCustomIcon = (cluster: { getChildCount: () => number }) => {
  const count = cluster.getChildCount();
  let size = "small";
  let dimensions = 30;

  if (count >= 10 && count < 50) {
    size = "medium";
    dimensions = 36;
  } else if (count >= 50) {
    size = "large";
    dimensions = 42;
  }

  return L.divIcon({
    html: `<div class="cluster-icon cluster-icon-${size}" style="font-size: 12px;">${count}</div>`,
    className: "custom-cluster-marker",
    iconSize: L.point(dimensions, dimensions, true),
  });
};

// Custom marker icon
const createIncidentIcon = (priority: string | null) => {
  const color = priorityColors[priority || "medium"] || priorityColors.medium;
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="
        background-color: ${color};
        width: 24px;
        height: 24px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 2px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      "></div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 24],
    popupAnchor: [0, -24],
  });
};

interface DashboardMapWidgetProps {
  incidents: Incident[];
  onExpandClick?: () => void;
}

export function DashboardMapWidget({ incidents, onExpandClick }: DashboardMapWidgetProps) {
  const mapRef = useRef<L.Map | null>(null);

  // Filter incidents with valid coordinates
  const mappableIncidents = incidents.filter(
    (inc) => inc.latitude !== null && inc.longitude !== null
  );

  // Calculate center from incidents or default to Somalia
  const center: [number, number] =
    mappableIncidents.length > 0
      ? [
          mappableIncidents.reduce((sum, inc) => sum + Number(inc.latitude || 0), 0) /
            mappableIncidents.length,
          mappableIncidents.reduce((sum, inc) => sum + Number(inc.longitude || 0), 0) /
            mappableIncidents.length,
        ]
      : [2.0469, 45.3182]; // Mogadishu default

  if (mappableIncidents.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-muted/50 rounded-lg">
        <div className="text-center p-6">
          <MapPin className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">
            No incidents with GPS coordinates
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={center}
        zoom={mappableIncidents.length === 1 ? 12 : 6}
        className="h-full w-full rounded-lg"
        ref={mapRef}
        scrollWheelZoom={true}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MarkerClusterGroup
          chunkedLoading
          iconCreateFunction={createClusterCustomIcon}
          maxClusterRadius={50}
          spiderfyOnMaxZoom={true}
          showCoverageOnHover={false}
          zoomToBoundsOnClick={true}
        >
          {mappableIncidents.map((incident) => (
            <Marker
              key={incident.id}
              position={[Number(incident.latitude!), Number(incident.longitude!)]}
              icon={createIncidentIcon(incident.priority)}
            >
              <Popup>
                <div className="min-w-[180px] p-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-primary font-medium">
                      {incident.tracking_code}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                        statusConfig[incident.status].color
                      }`}
                    >
                      {statusConfig[incident.status].label}
                    </span>
                  </div>

                  <h4 className="font-semibold text-foreground text-sm mb-1 line-clamp-2">
                    {incident.title}
                  </h4>

                  <p className="text-xs text-muted-foreground mb-2">
                    {format(new Date(incident.created_at), "MMM d, yyyy")}
                  </p>

                  <Button size="sm" className="w-full h-7 text-xs" asChild>
                    <Link to={`/admin/incidents/${incident.id}`}>
                      <ExternalLink className="h-3 w-3 mr-1" />
                      View Details
                    </Link>
                  </Button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      </MapContainer>

      {/* Expand Button */}
      {onExpandClick && (
        <Button
          size="sm"
          variant="secondary"
          className="absolute top-2 right-2 z-[1000] gap-1 shadow-md"
          onClick={onExpandClick}
        >
          <Maximize2 className="h-3.5 w-3.5" />
          Full Map
        </Button>
      )}

      {/* Stats Badge */}
      <div className="absolute bottom-2 left-2 z-[1000] bg-card/95 backdrop-blur-sm rounded-md shadow-md border border-border px-2 py-1 text-xs">
        <span className="font-medium">{mappableIncidents.length}</span>
        <span className="text-muted-foreground ml-1">locations</span>
      </div>

      {/* Priority Legend */}
      <div className="absolute bottom-2 right-2 z-[1000] bg-card/95 backdrop-blur-sm rounded-md shadow-md border border-border p-2">
        <div className="flex gap-2 text-xs">
          {["low", "medium", "high", "critical"].map((priority) => (
            <div key={priority} className="flex items-center gap-1">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: priorityColors[priority] }}
              />
              <span className="capitalize text-muted-foreground">{priority[0]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
