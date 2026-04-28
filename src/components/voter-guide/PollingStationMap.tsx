import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Tooltip, useMap } from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, Clock, Phone, Users, Navigation, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.matchMedia("(max-width: 640px)").matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return isMobile;
}

// Fix for default marker icons in Leaflet with Vite
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});


// Compute marker color based on selected mode
const getMarkerColor = (
  station: { capacity: string | null; registered?: number | null; voted?: number | null },
  colorBy: "capacity" | "turnout"
): string => {
  if (colorBy === "turnout") {
    const reg = station.registered ?? 0;
    const voted = station.voted ?? 0;
    if (reg <= 0 || voted <= 0) return "#94a3b8"; // slate-400 for no data
    const turnout = Math.round((voted / reg) * 100);
    if (turnout < 40) return "#ef4444";
    if (turnout <= 70) return "#eab308";
    return "#22c55e";
  }
  return station.capacity === "Low" ? "#3b82f6" : station.capacity === "Medium" ? "#eab308" : "#ef4444";
};

// ===== WCAG contrast helpers =====
const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  return [
    parseInt(h.substring(0, 2), 16),
    parseInt(h.substring(2, 4), 16),
    parseInt(h.substring(4, 6), 16),
  ];
};
const rgbToHex = (r: number, g: number, b: number): string =>
  "#" + [r, g, b]
    .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
    .join("");
const relLuminance = ([r, g, b]: [number, number, number]): number => {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const contrastRatio = (
  a: [number, number, number],
  b: [number, number, number]
): number => {
  const l1 = relLuminance(a);
  const l2 = relLuminance(b);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
};
// Pick fg/bg pair meeting WCAG AA (>=4.5:1). If neither black nor white
// passes against the original bg, progressively darken bg until white text
// reaches the target ratio.
const ensureContrast = (
  bgHex: string,
  minRatio = 4.5
): { bg: string; fg: string } => {
  const black: [number, number, number] = [15, 23, 42];
  const white: [number, number, number] = [255, 255, 255];
  let rgb = hexToRgb(bgHex);
  const cBlack = contrastRatio(rgb, black);
  const cWhite = contrastRatio(rgb, white);
  if (cBlack >= cWhite && cBlack >= minRatio) return { bg: bgHex, fg: "#0f172a" };
  if (cWhite >= minRatio) return { bg: bgHex, fg: "#ffffff" };
  for (let i = 0; i < 20; i++) {
    rgb = [rgb[0] * 0.85, rgb[1] * 0.85, rgb[2] * 0.85] as [number, number, number];
    if (contrastRatio(rgb, white) >= minRatio) {
      return { bg: rgbToHex(rgb[0], rgb[1], rgb[2]), fg: "#ffffff" };
    }
  }
  return { bg: "#0f172a", fg: "#ffffff" };
};


// Custom marker icon
const createCustomIcon = (color: string, ariaLabel = "Polling station") => {
  const safeLabel = ariaLabel.replace(/"/g, "&quot;");
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div role="button" tabindex="0" aria-label="${safeLabel}" style="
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
        outline: none;
      ">
        <svg
          aria-hidden="true"
          focusable="false"
          style="transform: rotate(45deg); width: 16px; height: 16px; color: white;"
          xmlns="http://www.w3.org/2000/svg" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          stroke-width="2"
        >
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

interface PollingStation {
  id: string;
  name: string;
  address: string;
  region: string | null;
  latitude: number | null;
  longitude: number | null;
  hours: string | null;
  phone: string | null;
  capacity: string | null;
  voters_count?: number | null;
  registered?: number | null;
  voted?: number | null;
}

interface PollingStationMapProps {
  stations: PollingStation[];
  selectedStation?: PollingStation | null;
  onStationSelect?: (station: PollingStation) => void;
  onStationDeselect?: () => void;
  userLocation?: { lat: number; lng: number } | null;
  focusKey?: string | null;
  defaultZoom?: number;
  colorBy?: "capacity" | "turnout";
}

// Create user location marker icon
const createUserLocationIcon = () => {
  return L.divIcon({
    className: "user-location-marker",
    html: `
      <div role="img" aria-label="Your current location" style="
        position: relative;
        width: 24px;
        height: 24px;
      ">
        <div aria-hidden="true" style="
          position: absolute;
          top: 0;
          left: 0;
          width: 24px;
          height: 24px;
          background-color: hsl(217, 91%, 60%);
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(59, 130, 246, 0.5);
        "></div>
        <div aria-hidden="true" style="
          position: absolute;
          top: -8px;
          left: -8px;
          width: 40px;
          height: 40px;
          background-color: rgba(59, 130, 246, 0.2);
          border-radius: 50%;
          animation: pulse 2s infinite;
        "></div>
      </div>
      <style>
        @keyframes pulse {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.3); opacity: 0.5; }
          100% { transform: scale(1); opacity: 1; }
        }
      </style>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

// Closes the mobile overlay when the user taps the map background
function MapClickHandler({ onMapClick }: { onMapClick: () => void }) {
  const map = useMap();
  useEffect(() => {
    map.on("click", onMapClick);
    return () => {
      map.off("click", onMapClick);
    };
  }, [map, onMapClick]);
  return null;
}

// Component to handle map centering when a station is selected or user location changes
function MapController({ 
  selectedStation, 
  userLocation,
  stations,
  focusKey,
}: { 
  selectedStation?: PollingStation | null;
  userLocation?: { lat: number; lng: number } | null;
  stations: PollingStation[];
  focusKey?: string | null;
}) {
  const map = useMap();
  const hasFlownToUser = useRef(false);
  
  useEffect(() => {
    if (userLocation && !hasFlownToUser.current) {
      map.flyTo([userLocation.lat, userLocation.lng], 13, { duration: 0.8 });
      hasFlownToUser.current = true;
    }
  }, [userLocation, map]);

  const prevSelectedId = useRef<string | null>(null);

  const fitToStations = () => {
    const valid = stations.filter((s) => s.latitude !== null && s.longitude !== null);
    if (valid.length === 0) return;
    if (valid.length === 1) {
      map.flyTo([valid[0].latitude!, valid[0].longitude!], 13, { duration: 0.7 });
      return;
    }
    const bounds = L.latLngBounds(valid.map((s) => [s.latitude!, s.longitude!] as [number, number]));
    const maxZoom = focusKey === "all" ? 11 : 14;
    map.flyToBounds(bounds, { padding: [40, 40], duration: 0.7, maxZoom });
  };

  useEffect(() => {
    if (selectedStation?.latitude && selectedStation?.longitude) {
      const targetZoom = 15;
      const isMobileView = window.matchMedia("(max-width: 640px)").matches;
      if (isMobileView) {
        // Shift the map center UP in projected pixels so the marker appears
        // in the lower portion of the viewport, just under the fixed overlay card.
        const point = map.project([selectedStation.latitude, selectedStation.longitude], targetZoom);
        const shifted = L.point(point.x, point.y - 140);
        const newCenter = map.unproject(shifted, targetZoom);
        map.flyTo(newCenter, targetZoom, { duration: 0.5 });
      } else {
        map.flyTo([selectedStation.latitude, selectedStation.longitude], targetZoom, { duration: 0.5 });
      }
      prevSelectedId.current = selectedStation.id;
    } else if (prevSelectedId.current) {
      prevSelectedId.current = null;
      fitToStations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStation, map]);

  // Fit to stations: filtered set when filter active, all stations otherwise
  useEffect(() => {
    if (!focusKey) return;
    fitToStations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey, map]);
  
  return null;
}

function MobileOverlayCard({
  station,
  onClose,
  onDirections,
}: {
  station: PollingStation;
  onClose: () => void;
  onDirections: () => void;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { t } = useLanguage();

  // Prevent map gestures (drag/zoom/scroll) when interacting inside the card
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    L.DomEvent.disableClickPropagation(el);
    L.DomEvent.disableScrollPropagation(el);
  }, []);

  return (
    <div
      ref={cardRef}
      role="dialog"
      aria-label={station.name}
      className="absolute left-1/2 -translate-x-1/2 top-[42%] -translate-y-1/2 z-[1100] w-[calc(100%-48px)] max-w-[340px] bg-card rounded-2xl shadow-2xl border border-border p-4 animate-fade-in"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute top-2 right-2 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
      <h4 className="font-semibold text-base mb-2 text-slate-950 pr-6">{station.name}</h4>
      <p className="text-sm mb-3 text-secondary font-medium">{station.address}</p>
      <div className="space-y-1.5 text-sm mb-3">
        {station.region && (
          <div className="flex items-center gap-2 text-secondary font-medium">
            <MapPin className="lucide lucide-map-pin h-3.5 w-3.5 text-destructive" />
            <span>{station.region}</span>
          </div>
        )}
        {station.hours && (
          <div className="flex items-center gap-2 text-secondary font-medium">
            <Clock className="lucide lucide-clock h-3.5 w-3.5 text-destructive" />
            <span>{station.hours}</span>
          </div>
        )}
        {station.phone && (
          <div className="flex items-center gap-2 text-muted-foreground font-medium">
            <Phone className="h-3.5 w-3.5" />
            <span>{station.phone}</span>
          </div>
        )}
        {station.capacity && (
          <div className="flex items-center gap-2 font-medium">
            <Users className="lucide lucide-users h-3.5 w-3.5 text-destructive" />
            <span className={
              station.capacity === "Low"
                ? "text-blue-600"
                : station.capacity === "Medium"
                ? "text-yellow-600"
                : "text-red-600"
            }>
              {station.capacity} {t("voterGuide.finder.capacityShort")}
            </span>
          </div>
        )}
        {!!station.registered && station.registered > 0 && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <span aria-hidden>👥</span>
            <span>{t("voterGuide.finder.registered")}: {station.registered.toLocaleString()}</span>
          </div>
        )}
        {!!station.voted && station.voted > 0 && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <span aria-hidden>🗳</span>
            <span>{t("voterGuide.finder.voted")}: {station.voted.toLocaleString()}</span>
          </div>
        )}
        {(() => {
          const turnout = station.registered && station.registered > 0 && station.voted && station.voted > 0
            ? Math.round((station.voted / station.registered) * 100)
            : 0;
          return turnout > 0 ? (
            <div className="flex items-center gap-2 text-sm">
              <span aria-hidden>📊</span>
              <span className={
                turnout < 40 ? "text-red-600" : turnout <= 70 ? "text-yellow-600" : "text-green-600"
              }>
                {t("voterGuide.finder.turnout")}: {turnout}%
              </span>
            </div>
          ) : null;
        })()}
      </div>
      <Button size="sm" className="w-full" onClick={onDirections}>
        <Navigation className="h-3.5 w-3.5 mr-1.5" />
        Get Directions
      </Button>
    </div>
  );
}

export function PollingStationMap({ 
  stations, 
  selectedStation,
  onStationSelect,
  onStationDeselect,
  userLocation,
  focusKey,
  defaultZoom,
  colorBy = "capacity",
}: PollingStationMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const isMobile = useIsMobile();
  const { t } = useLanguage();

  // Filter stations with valid coordinates
  const mappableStations = stations.filter(
    (s) => s.latitude !== null && s.longitude !== null
  );

  // Calculate center - prioritize user location, then stations, then default
  const center: [number, number] = userLocation
    ? [userLocation.lat, userLocation.lng]
    : mappableStations.length > 0
      ? [
          mappableStations.reduce((sum, s) => sum + (s.latitude || 0), 0) / mappableStations.length,
          mappableStations.reduce((sum, s) => sum + (s.longitude || 0), 0) / mappableStations.length,
        ]
      : [2.0469, 45.3182]; // Mogadishu default

  const handleGetDirections = (station: PollingStation) => {
    if (station.latitude && station.longitude) {
      window.open(
        `https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`,
        "_blank"
      );
    }
  };

  if (mappableStations.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-muted/50 rounded-lg">
        <div className="text-center p-8">
          <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">
            No polling stations with coordinates available.
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Add GPS coordinates to stations to display them on the map.
          </p>
        </div>
      </div>
    );
  }

  const initialZoom = defaultZoom ?? (mappableStations.length === 1 ? 14 : 10);

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={center}
        zoom={initialZoom}
        className="h-full w-full rounded-lg"
        ref={mapRef}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapController selectedStation={selectedStation} userLocation={userLocation} stations={mappableStations} focusKey={focusKey} />
        {isMobile && selectedStation && (
          <MapClickHandler onMapClick={() => onStationDeselect?.()} />
        )}
        
        {/* User location marker */}
        {userLocation && (
          <Marker
            position={[userLocation.lat, userLocation.lng]}
            icon={createUserLocationIcon()}
            zIndexOffset={1000}
          >
            <Popup autoPan keepInView autoPanPadding={[20, 20]} maxWidth={280}>
              <div className="text-center p-1">
                <p className="font-semibold text-foreground">Your Location</p>
              </div>
            </Popup>
          </Marker>
        )}
        {mappableStations.map((station) => {
          const displayName = station.name
            ? station.name.charAt(0).toUpperCase() + station.name.slice(1)
            : "Polling station";
          let statusText = "";
          if (colorBy === "turnout") {
            const reg = station.registered ?? 0;
            const voted = station.voted ?? 0;
            if (reg > 0) {
              statusText = `, turnout ${Math.round((voted / reg) * 100)} percent`;
            } else {
              statusText = ", turnout data unavailable";
            }
          } else if (station.capacity) {
            statusText = `, ${station.capacity} capacity`;
          }
          const ariaLabel = `Polling station: ${displayName}${statusText}. Press Enter to view details.`;
          const tooltipId = `ps-tooltip-${station.id}`;
          return (
          <Marker
            key={station.id}
            position={[station.latitude!, station.longitude!]}
            icon={createCustomIcon(getMarkerColor(station, colorBy), ariaLabel)}
            eventHandlers={{
              click: () => onStationSelect?.(station),
              popupclose: () => { if (!isMobile) onStationDeselect?.(); },
              add: (e: L.LeafletEvent) => {
                const marker = e.target as L.Marker;
                const el = marker.getElement() as HTMLElement | null;
                if (!el) return;
                const focusable = el.querySelector<HTMLElement>('[role="button"]') ?? el;
                const onKey = (ev: KeyboardEvent) => {
                  if (ev.key === "Enter" || ev.key === " ") {
                    ev.preventDefault();
                    onStationSelect?.(station);
                    marker.openPopup();
                  }
                };
                const onFocus = () => marker.openTooltip();
                const onBlur = () => marker.closeTooltip();
                focusable.addEventListener("keydown", onKey);
                focusable.addEventListener("focus", onFocus);
                focusable.addEventListener("blur", onBlur);
                (marker as L.Marker & { _a11yCleanup?: () => void })._a11yCleanup = () => {
                  focusable.removeEventListener("keydown", onKey);
                  focusable.removeEventListener("focus", onFocus);
                  focusable.removeEventListener("blur", onBlur);
                };
              },
              remove: (e: L.LeafletEvent) => {
                const marker = e.target as L.Marker & { _a11yCleanup?: () => void };
                marker._a11yCleanup?.();
              },
            }}
          >
            <Tooltip
              direction="top"
              offset={[0, -28]}
              opacity={1}
              className="ps-marker-tooltip"
              eventHandlers={{
                add: (e: { target: { getElement: () => HTMLElement | null; _source?: L.Marker } }) => {
                  const el = e.target.getElement();
                  if (el) {
                    const color = getMarkerColor(station, colorBy);
                    // Compute readable text color via YIQ luminance
                    const hex = color.replace("#", "");
                    const r = parseInt(hex.substring(0, 2), 16);
                    const g = parseInt(hex.substring(2, 4), 16);
                    const b = parseInt(hex.substring(4, 6), 16);
                    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
                    const fg = yiq >= 160 ? "#0f172a" : "#ffffff";
                    el.style.setProperty("--tooltip-bg", color);
                    el.style.setProperty("--tooltip-fg", fg);
                    el.setAttribute("role", "tooltip");
                    el.id = tooltipId;
                  }
                  const markerEl = e.target._source?.getElement() as HTMLElement | null;
                  const focusable = markerEl?.querySelector<HTMLElement>('[role="button"]');
                  focusable?.setAttribute("aria-describedby", tooltipId);
                },
                remove: (e: { target: { _source?: L.Marker } }) => {
                  const markerEl = e.target._source?.getElement() as HTMLElement | null;
                  const focusable = markerEl?.querySelector<HTMLElement>('[role="button"]');
                  focusable?.removeAttribute("aria-describedby");
                },
              }}
            >
              {displayName}
            </Tooltip>
            {!isMobile && (
              <Popup
                autoPan
                keepInView
                autoPanPaddingTopLeft={[20, 80]}
                autoPanPaddingBottomRight={[20, 20]}
                maxWidth={260}
                minWidth={220}
                offset={[0, -28]}
              >
                <div className="min-w-[200px] p-1">
                  <h4 className="font-semibold text-base mb-2 text-slate-950">
                    {station.name}
                  </h4>
                  <p className="text-sm mb-3 text-secondary font-medium">
                    {station.address}
                  </p>

                  <div className="space-y-1.5 text-sm mb-3">
                    {station.region && (
                      <div className="flex items-center gap-2 text-secondary font-medium">
                        <MapPin className="lucide lucide-map-pin h-3.5 w-3.5 text-destructive" />
                        <span>{station.region}</span>
                      </div>
                    )}
                    {station.hours && (
                      <div className="flex items-center gap-2 text-secondary font-medium">
                        <Clock className="lucide lucide-clock h-3.5 w-3.5 text-destructive" />
                        <span>{station.hours}</span>
                      </div>
                    )}
                    {station.phone && (
                      <div className="flex items-center gap-2 text-muted-foreground font-medium">
                        <Phone className="h-3.5 w-3.5" />
                        <span>{station.phone}</span>
                      </div>
                    )}
                    {station.capacity && (
                      <div className="flex items-center gap-2 font-medium">
                        <Users className="lucide lucide-users h-3.5 w-3.5 text-destructive" />
                        <span className={
                          station.capacity === "Low"
                            ? "text-blue-600"
                            : station.capacity === "Medium"
                            ? "text-yellow-600"
                            : "text-red-600"
                        }>
                          {station.capacity} {t("voterGuide.finder.capacityShort")}
                        </span>
                      </div>
                    )}
                    {!!station.registered && station.registered > 0 && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <span aria-hidden>👥</span>
                        <span>{t("voterGuide.finder.registered")}: {station.registered.toLocaleString()}</span>
                      </div>
                    )}
                    {!!station.voted && station.voted > 0 && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <span aria-hidden>🗳</span>
                        <span>{t("voterGuide.finder.voted")}: {station.voted.toLocaleString()}</span>
                      </div>
                    )}
                    {(() => {
                      const turnout = station.registered && station.registered > 0 && station.voted && station.voted > 0
                        ? Math.round((station.voted / station.registered) * 100)
                        : 0;
                      return turnout > 0 ? (
                        <div className="flex items-center gap-2 text-sm">
                          <span aria-hidden>📊</span>
                          <span className={
                            turnout < 40 ? "text-red-600" : turnout <= 70 ? "text-yellow-600" : "text-green-600"
                          }>
                            {t("voterGuide.finder.turnout")}: {turnout}%
                          </span>
                        </div>
                      ) : null;
                    })()}
                  </div>

                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => handleGetDirections(station)}
                  >
                    <Navigation className="h-3.5 w-3.5 mr-1.5" />
                    Get Directions
                  </Button>
                </div>
              </Popup>
            )}
          </Marker>
          );
        })}
    </MapContainer>

    {/* Mobile fixed overlay card — matches screenshot position */}
    {isMobile && selectedStation && (
      <MobileOverlayCard
        station={selectedStation}
        onClose={() => onStationDeselect?.()}
        onDirections={() => handleGetDirections(selectedStation)}
      />
    )}
    
    {/* Station Count Badge */}
    <div className="absolute top-4 right-4 z-[1000] bg-card/95 backdrop-blur-sm rounded-lg shadow-lg border border-border px-3 py-2 flex items-center gap-2">
      <MapPin className="h-4 w-4 text-primary" />
      <span className="text-sm font-semibold text-foreground">{mappableStations.length}</span>
      <span className="text-sm text-muted-foreground">{t("voterGuide.finder.stations")}</span>
    </div>

    {/* Map Legend */}
    <div className="absolute bottom-4 left-4 z-[1000] bg-card/95 backdrop-blur-sm rounded-lg shadow-lg border border-border p-3 text-sm">
      <h4 className="font-semibold text-foreground mb-2 text-xs uppercase tracking-wide">{t("voterGuide.finder.legend")}</h4>
      
      <div className="space-y-2">
        {userLocation && (
          <div className="pb-2 border-b border-border">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-500 border-2 border-white shadow-sm" />
              <span className="text-foreground">{t("voterGuide.finder.yourLocation")}</span>
            </div>
          </div>
        )}
        
        <div>
          <p className="text-muted-foreground text-xs mb-1">
            {colorBy === "turnout" ? t("voterGuide.finder.turnout") : t("voterGuide.finder.stationCapacity")}
          </p>
          <div className="space-y-1">
            {colorBy === "turnout" ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full border border-white shadow-sm bg-blue-500" />
                  <span className="text-foreground">{t("voterGuide.finder.high")} (&gt;70%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-yellow-500 border border-white shadow-sm" />
                  <span className="text-foreground">{t("voterGuide.finder.medium")} (40–70%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-500 border border-white shadow-sm" />
                  <span className="text-foreground">{t("voterGuide.finder.low")} (&lt;40%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-slate-400 border border-white shadow-sm" />
                  <span className="text-foreground">{t("voterGuide.finder.noData")}</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full border border-white shadow-sm bg-blue-500" />
                  <span className="text-foreground">{t("voterGuide.finder.low")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-yellow-500 border border-white shadow-sm" />
                  <span className="text-foreground">{t("voterGuide.finder.medium")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-500 border border-white shadow-sm" />
                  <span className="text-foreground">{t("voterGuide.finder.high")}</span>
                </div>
              </>
            )}
          </div>
        </div>
        
      </div>
    </div>
  </div>
  );
}
