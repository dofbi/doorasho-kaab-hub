import { useState, Suspense, lazy, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  MapPin,
  Search,
  Navigation,
  Clock,
  Phone,
  Users,
  Loader2,
  List,
  Map,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Slider } from "@/components/ui/slider";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from "recharts";

const PollingStationMap = lazy(() =>
  import("@/components/voter-guide/PollingStationMap").then((m) => ({ default: m.PollingStationMap }))
);

interface PollingStation {
  id: string;
  name: string;
  address: string;
  federal_state: string | null;
  region: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  hours: string | null;
  phone: string | null;
  capacity: string | null;
  voters_count?: number | null;
  registered?: number | null;
  voted?: number | null;
}

const capitalizeFirst = (s: string): string =>
  s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

interface PollingStationFinderSectionProps {
  title?: string | null;
  content?: string | null;
  settings?: Record<string, unknown>;
}

export function PollingStationFinderSection({ title, content, settings = {} }: PollingStationFinderSectionProps) {
  const { t } = useLanguage();

  const defaultView = (settings.default_view as "list" | "map") || "list";
  const showFilters = settings.show_filters !== false;
  const showSearch = settings.show_search !== false;
  const showGps = settings.show_gps !== false;
  const showDistance = settings.show_distance !== false;
  const maxTopItems = (settings.max_top_items as number) || 5;
  const mapHeight = (settings.map_height as number) || 500;
  const defaultZoom = (settings.default_zoom as number) || 10;

  const [searchLocation, setSearchLocation] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [viewMode, setViewMode] = useState<"list" | "map">(defaultView);
  const [colorBy, setColorBy] = useState<"capacity" | "turnout">("capacity");
  const [selectedStation, setSelectedStation] = useState<PollingStation | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [maxDistance, setMaxDistance] = useState<number>(0);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [locationFilter, setLocationFilter] = useState<{ type: "federal_state" | "region" | "city"; value: string } | null>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const stationRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (viewMode === "list" && selectedStation && showResults) {
      const el = stationRefs.current[selectedStation.id];
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [selectedStation, viewMode, showResults]);

  const distanceOptions = [0, 5, 10, 25, 50, 100];
  const getDistanceLabel = (v: number) => (v === 0 ? "All" : `${v}km`);

  const { data: pollingStations, isLoading: loadingStations } = useQuery({
    queryKey: ["polling-stations-public"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("polling_stations")
        .select("id, name, address, federal_state, region, city, latitude, longitude, hours, phone, capacity, registered, voted")
        .eq("is_active", true)
        .order("name", { ascending: true });
      if (error) throw error;
      return data as PollingStation[];
    },
  });

  const handleSearch = () => {
    if (searchLocation.trim()) setShowResults(true);
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        setSearchLocation("Current Location");
        setShowResults(true);
        setIsLocating(false);
      },
      () => {
        alert("Unable to get your location. Please check your browser permissions.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const filteredStations = pollingStations
    ?.filter((s) => {
      if (!searchLocation || searchLocation === "Current Location") return true;
      const q = searchLocation.toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q) ||
        s.federal_state?.toLowerCase().includes(q) ||
        s.region?.toLowerCase().includes(q) ||
        s.city?.toLowerCase().includes(q)
      );
    })
    ?.map((s) => {
      let distance: number | null = null;
      if (userLocation && s.latitude && s.longitude) {
        distance = calculateDistance(userLocation.lat, userLocation.lng, s.latitude, s.longitude);
      }
      return { ...s, distance };
    })
    ?.filter((s) => (maxDistance > 0 && s.distance !== null ? s.distance <= maxDistance : true))
    ?.sort((a, b) => {
      if (a.distance !== null && b.distance !== null) return a.distance - b.distance;
      if (a.distance !== null) return -1;
      if (b.distance !== null) return 1;
      return a.name.localeCompare(b.name);
    });

  return (
    <section className="container-app py-8 lg:py-12">
      <div className="card-elevated p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-info/10 text-info flex items-center justify-center">
              <MapPin className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">
                {title || t("voterGuide.finder.title")}
              </h2>
              {content && <p className="text-sm text-muted-foreground">{content}</p>}
            </div>
          </div>

          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "list" | "map")}>
            <TabsList>
              <TabsTrigger value="list" className="gap-2">
                <List className="h-4 w-4" />
                {t("voterGuide.finder.listView")}
              </TabsTrigger>
              <TabsTrigger value="map" className="gap-2">
                <Map className="h-4 w-4" />
                {t("voterGuide.finder.mapView")}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Stats Cards: Registered / Voted / Turnout — only when a specific station is selected */}
        {(() => {
          if (!selectedStation) return null;
          const totalRegistered = selectedStation.registered ?? 0;
          const totalVoted = selectedStation.voted ?? 0;
          const turnout = totalRegistered > 0 ? Math.round((totalVoted / totalRegistered) * 100) : 0;
          if (totalRegistered === 0 && totalVoted === 0) return null;
          const turnoutColor =
            turnout < 40 ? "text-red-600" : turnout <= 70 ? "text-yellow-600" : "text-green-600";
          const scopeLabel = selectedStation.name;
          const registeredTip = `Registered voters at ${scopeLabel}.`;
          const votesTip = `Voted so far at ${scopeLabel}.`;
          const turnoutTip = totalRegistered > 0
            ? `${totalVoted.toLocaleString()} of ${totalRegistered.toLocaleString()} registered voters have voted at ${scopeLabel}.`
            : `No registered voters recorded for ${scopeLabel}.`;
          return (
            <TooltipProvider delayDuration={150}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="rounded-xl border border-border bg-card p-4 flex items-center gap-3 cursor-help">
                      <div className="text-2xl" aria-hidden>👥</div>
                      <div>
                        <div className="text-xs uppercase tracking-wide text-muted-foreground font-semibold">{t("voterGuide.finder.registered")}</div>
                        <div className="text-2xl font-bold text-foreground">{totalRegistered.toLocaleString()}</div>
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>{registeredTip}</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="rounded-xl border border-border bg-card p-4 flex items-center gap-3 cursor-help">
                      <div className="text-2xl" aria-hidden>🗳</div>
                      <div>
                        <div className="text-xs uppercase tracking-wide text-muted-foreground font-semibold">{t("voterGuide.finder.voted")}</div>
                        <div className="text-2xl font-bold text-foreground">{totalVoted.toLocaleString()}</div>
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>{votesTip}</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="rounded-xl border border-border bg-card p-4 flex items-center gap-3 cursor-help">
                      <div className="text-2xl" aria-hidden>📊</div>
                      <div>
                        <div className="text-xs uppercase tracking-wide text-muted-foreground font-semibold">{t("voterGuide.finder.turnout")}</div>
                        <div className={`text-2xl font-bold ${turnoutColor}`}>{turnout}%</div>
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>{turnoutTip}</TooltipContent>
                </Tooltip>
              </div>
            </TooltipProvider>
          );
        })()}

        {/* Turnout breakdown chart — per-scope when a station is selected, otherwise filtered totals */}
        {(() => {
          const all = pollingStations ?? [];
          const stations = filteredStations ?? [];

          const aggregate = (list: PollingStation[]) =>
            list.reduce(
              (a, s) => ({
                registered: a.registered + (s.registered ?? 0),
                voted: a.voted + (s.voted ?? 0),
              }),
              { registered: 0, voted: 0 }
            );

          type Row = {
            key: string;
            tier: string;
            sublabel?: string;
            Voted: number;
            Remaining: number;
            registered: number;
            turnoutPct: number;
          };
          let rows: Row[] = [];
          let titleScope = "";

          const buildRow = (
            key: string,
            tier: string,
            sublabel: string | undefined,
            list: PollingStation[]
          ): Row | null => {
            if (list.length === 0) return null;
            const a = aggregate(list);
            if (a.registered === 0 && a.voted === 0) return null;
            const v = Math.min(a.voted, a.registered);
            return {
              key,
              tier,
              sublabel,
              Voted: v,
              Remaining: Math.max(a.registered - v, 0),
              registered: a.registered,
              turnoutPct: a.registered > 0 ? Math.round((v / a.registered) * 100) : 0,
            };
          };

          if (selectedStation) {
            const fs = selectedStation.federal_state;
            const rg = selectedStation.region;
            const ct = selectedStation.city;

            // Pick the most specific available scope: city > region > federal_state
            let row: Row | null = null;
            if (ct && rg && fs) {
              row = buildRow(
                "ct",
                ct,
                undefined,
                all.filter((s) => s.federal_state === fs && s.region === rg && s.city === ct)
              );
              titleScope = ct;
            } else if (rg && fs) {
              row = buildRow(
                "rg",
                rg,
                undefined,
                all.filter((s) => s.federal_state === fs && s.region === rg)
              );
              titleScope = rg;
            } else if (fs) {
              row = buildRow("fs", fs, undefined, all.filter((s) => s.federal_state === fs));
              titleScope = fs;
            }

            rows = row ? [row] : [];
          } else {
            // Hide the chart entirely when no station is selected and no filter/search is active
            if (!locationFilter && !searchLocation) return null;
            if (stations.length === 0) return null;
            const scopeLabel = locationFilter?.value
              ? locationFilter.value
              : searchLocation
              ? searchLocation
              : "";
            const row = buildRow("scope", scopeLabel, undefined, stations);
            if (!row) return null;
            rows = [row];
            titleScope = scopeLabel;
          }

          if (rows.length === 0) return null;
          const maxRegistered = Math.max(...rows.map((r) => r.registered), 1);

          return (
            <div className="mb-4 rounded-lg border border-border bg-card p-4">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <div className="text-sm font-semibold text-foreground">
                  {t("voterGuide.finder.turnoutBreakdown")} — <span className="text-muted-foreground font-normal">{capitalizeFirst(titleScope)}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block w-2.5 h-2.5 rounded-sm bg-primary" /> {t("voterGuide.finder.voted")}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block w-2.5 h-2.5 rounded-sm bg-muted border border-border" /> {t("voterGuide.finder.remaining")}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                {rows.map((r) => (
                  <div
                    key={r.key}
                    className="grid grid-cols-[minmax(70px,20%)_1fr_auto] sm:grid-cols-[110px_1fr_auto] items-center gap-2 sm:gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-foreground truncate">{capitalizeFirst(r.tier)}</div>
                      {r.sublabel && (
                        <div className="text-[10px] text-muted-foreground truncate">{capitalizeFirst(r.sublabel)}</div>
                      )}
                    </div>
                    <div className="min-w-0 w-full h-7 sm:h-8">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={[{ name: r.tier, Voted: r.Voted, Remaining: r.Remaining }]}
                          layout="vertical"
                          margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
                          barCategoryGap={0}
                        >
                          <XAxis type="number" hide domain={[0, maxRegistered]} />
                          <YAxis type="category" dataKey="name" hide />
                          <RechartsTooltip
                            cursor={{ fill: "hsl(var(--muted) / 0.3)" }}
                            wrapperStyle={{ zIndex: 50, outline: "none" }}
                            allowEscapeViewBox={{ x: true, y: true }}
                            contentStyle={{
                              backgroundColor: "hsl(var(--background))",
                              border: "1px solid hsl(var(--border))",
                              borderRadius: "8px",
                              fontSize: "12px",
                              boxShadow: "0 4px 12px hsl(var(--foreground) / 0.1)",
                            }}
                            formatter={(value: number, name: string) => {
                              const pct = r.registered > 0 ? Math.round((value / r.registered) * 100) : 0;
                              return [`${value.toLocaleString()} (${pct}%)`, name];
                            }}
                            labelFormatter={() => `${capitalizeFirst(r.tier)}${r.sublabel ? ` — ${capitalizeFirst(r.sublabel)}` : ""}`}
                          />
                          <Bar dataKey="Voted" stackId="a" fill="hsl(var(--primary))" radius={[4, 0, 0, 4]} />
                          <Bar dataKey="Remaining" stackId="a" fill="hsl(var(--muted))" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="text-xs tabular-nums text-right leading-tight min-w-0">
                      <div className="font-semibold text-foreground">
                        {r.turnoutPct}% — {r.Voted.toLocaleString()}
                      </div>
                      <div className="text-muted-foreground hidden sm:block">
                        {Math.max(100 - r.turnoutPct, 0)}% — {r.Remaining.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-muted-foreground/80 hidden sm:block">
                        {t("voterGuide.finder.registered")}: {r.registered.toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {!selectedStation && (
                <div className="mt-3 text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">{stations.length}</span>{" "}
                  {stations.length === 1 ? t("voterGuide.finder.stationInScope") : t("voterGuide.finder.stationsInScope")}
                </div>
              )}
            </div>
          );
        })()}

        {/* Color-by toggle (visible in map view) */}
        {viewMode === "map" && (
          <div className="flex items-center justify-end gap-2 mb-3">
            <span className="text-xs text-muted-foreground font-medium">{t("voterGuide.finder.colorMarkersBy")}</span>
            <Tabs value={colorBy} onValueChange={(v) => setColorBy(v as "capacity" | "turnout")}>
              <TabsList className="h-8">
                <TabsTrigger value="capacity" className="text-xs h-6 px-3">{t("voterGuide.finder.capacityShort")}</TabsTrigger>
                <TabsTrigger value="turnout" className="text-xs h-6 px-3">{t("voterGuide.finder.turnout")}</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        )}

        {showFilters && pollingStations && pollingStations.length > 0 && (() => {
          const eq = (a: string | null | undefined, b: string | null | undefined) =>
            (a ?? "").trim().toLowerCase() === (b ?? "").trim().toLowerCase();

          // Derive active scope from current locationFilter
          const activeFederalState =
            locationFilter?.type === "federal_state"
              ? locationFilter.value
              : null;
          const activeRegion =
            locationFilter?.type === "region" ? locationFilter.value : null;

          // Cascading scopes
          const regionScope = activeFederalState
            ? pollingStations.filter((s) => eq(s.federal_state, activeFederalState))
            : pollingStations;
          const cityScope = activeRegion
            ? regionScope.filter((s) => eq(s.region, activeRegion))
            : regionScope;

          const countBy = (
            list: PollingStation[],
            key: "federal_state" | "region" | "city",
          ) => {
            const counts: Record<string, number> = {};
            list.forEach((s) => {
              const v = s[key];
              if (v && v.trim()) counts[v] = (counts[v] || 0) + 1;
            });
            return Object.entries(counts)
              .sort((a, b) => b[1] - a[1])
              .slice(0, maxTopItems)
              .map(([name, count]) => ({ name, count }));
          };
          const topFederalStates = countBy(pollingStations, "federal_state");
          const topRegions = countBy(regionScope, "region");
          const topCities = countBy(cityScope, "city");
          if (topFederalStates.length === 0 && topRegions.length === 0 && topCities.length === 0) return null;

          // Show the active value of each level, even when the selected
          // locationFilter belongs to a deeper level (e.g. user picked a city
          // — we still want the federal state / region pills to reflect the
          // current scope if known).
          const currentFederalStateValue =
            activeFederalState ??
            (locationFilter
              ? topFederalStates.find((o) => eq(o.name, searchLocation))?.name ?? ""
              : "");
          const currentRegionValue =
            activeRegion ??
            (locationFilter?.type === "city"
              ? topRegions.find((o) => eq(o.name, searchLocation))?.name ?? ""
              : "");
          const currentCityValue =
            locationFilter?.type === "city"
              ? topCities.find((o) => eq(o.name, locationFilter.value))?.name ?? ""
              : "";

          const handleSelect = (val: string, type: "federal_state" | "region" | "city") => {
            if (val === "__clear__") {
              // Clearing a level also clears dependent levels & per-station selection.
              setSearchLocation("");
              setShowResults(false);
              setLocationFilter(null);
              setSelectedStation(null);
            } else {
              setSearchLocation(val);
              setShowResults(true);
              setLocationFilter({ type, value: val });
              // Changing federal state or region invalidates a previously
              // chosen station.
              if (type !== "city") setSelectedStation(null);
            }
            setShowSuggestions(false);
          };

          return (
            <div className="relative z-20 mb-4 flex flex-wrap gap-2">
              {topFederalStates.length > 0 && (() => {
                const currentFederalState =
                  topFederalStates.find((o) => eq(o.name, currentFederalStateValue))?.name ?? "";
                return (
                  <Select value={currentFederalState} onValueChange={(v) => handleSelect(v, "federal_state")}>
                    <SelectTrigger className="h-9 w-auto min-w-[160px] text-xs font-bold [&>span]:font-bold">
                      <SelectValue placeholder={t("voterGuide.finder.federalStates") || "Federal State/Region"} />
                    </SelectTrigger>
                    <SelectContent className="z-[1000]">
                      <SelectItem value="__clear__" className={currentFederalState === "" ? "font-extrabold" : "font-bold"}>
                        {t("voterGuide.finder.allFederalStates") || "All federal states/regions"}
                      </SelectItem>
                      {topFederalStates.map((f) => {
                        const isSelected = f.name === currentFederalState;
                        return (
                          <SelectItem key={f.name} value={f.name} className={isSelected ? "font-extrabold" : "font-bold"}>
                            {f.name.charAt(0).toUpperCase() + f.name.slice(1)}{" "}
                            <span className={isSelected ? "text-muted-foreground/60 font-semibold" : "text-muted-foreground font-bold"}>
                              ({f.count})
                            </span>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                );
              })()}
              {topRegions.length > 0 && (() => {
                const currentRegion =
                  topRegions.find((o) => eq(o.name, currentRegionValue))?.name ?? "";
                return (
                  <Select value={currentRegion} onValueChange={(v) => handleSelect(v, "region")}>
                    <SelectTrigger className="h-9 w-auto min-w-[160px] text-xs font-bold [&>span]:font-bold">
                      <SelectValue placeholder={t("voterGuide.finder.regions") || "Regions"} />
                    </SelectTrigger>
                    <SelectContent className="z-[1000]">
                      <SelectItem value="__clear__" className={currentRegion === "" ? "font-extrabold" : "font-bold"}>
                        {t("voterGuide.finder.allRegions") || "All regions"}
                      </SelectItem>
                      {topRegions.map((r) => {
                        const isSelected = r.name === currentRegion;
                        return (
                          <SelectItem key={r.name} value={r.name} className={isSelected ? "font-extrabold" : "font-bold"}>
                            {r.name}{" "}
                            <span className={isSelected ? "text-muted-foreground/60 font-semibold" : "text-muted-foreground font-bold"}>
                              ({r.count})
                            </span>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                );
              })()}
              {topCities.length > 0 && (() => {
                const currentCity =
                  topCities.find((o) => eq(o.name, currentCityValue))?.name ?? "";
                return (
                  <Select value={currentCity} onValueChange={(v) => handleSelect(v, "city")}>
                    <SelectTrigger className="h-9 w-auto min-w-[160px] text-xs font-bold [&>span]:font-bold">
                      <SelectValue placeholder={t("voterGuide.finder.cities") || "Cities"} />
                    </SelectTrigger>
                    <SelectContent className="z-[1000]">
                      <SelectItem value="__clear__" className={currentCity === "" ? "font-extrabold" : "font-bold"}>
                        {t("voterGuide.finder.allCities") || "All cities"}
                      </SelectItem>
                      {topCities.map((c) => {
                        const isSelected = c.name === currentCity;
                        return (
                          <SelectItem key={c.name} value={c.name} className={isSelected ? "font-extrabold" : "font-bold"}>
                            {c.name}{" "}
                            <span className={isSelected ? "text-muted-foreground/60 font-semibold" : "text-muted-foreground font-bold"}>
                              ({c.count})
                            </span>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                );
              })()}
              {locationFilter?.type === "city" && (() => {
                const stationsInCity = (pollingStations || [])
                  .filter((s) => s.city?.toLowerCase() === locationFilter.value.toLowerCase())
                  .sort((a, b) => a.name.localeCompare(b.name));
                if (stationsInCity.length === 0) return null;
                const currentStationId = selectedStation?.id ?? "";
                const cityStationCount = stationsInCity.length;
                const stationPlaceholder = (t("voterGuide.finder.pollingStationIn") || "Polling station in {city}").replace("{city}", locationFilter.value);
                return (
                  <Select
                    value={currentStationId}
                    onValueChange={(v) => {
                      if (v === "__clear__") {
                        setSelectedStation(null);
                      } else {
                        const station = stationsInCity.find((s) => s.id === v);
                        if (station) {
                          setSelectedStation(station);
                          setShowResults(true);
                        }
                      }
                    }}
                  >
                    <SelectTrigger className="h-9 w-auto min-w-[200px] text-xs font-bold [&>span]:font-bold">
                      <SelectValue
                        placeholder={`${stationPlaceholder} (${cityStationCount})`}
                      />
                    </SelectTrigger>
                    <SelectContent className="z-[1000]">
                      <SelectItem value="__clear__" className={currentStationId === "" ? "font-extrabold" : "font-bold"}>
                        {(t("voterGuide.finder.allStationsInCity") || "All stations in {city}").replace("{city}", locationFilter.value)}
                      </SelectItem>
                      {stationsInCity.map((s) => {
                        const isSelected = s.id === currentStationId;
                        return (
                          <SelectItem key={s.id} value={s.id} className={isSelected ? "font-extrabold" : "font-bold"}>
                            {s.name}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                );
              })()}
              {locationFilter?.type === "city" && selectedStation && (() => {
                return (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 text-xs font-bold"
                    onClick={() => {
                      setSearchLocation("");
                      setShowResults(false);
                      setLocationFilter(null);
                      setSelectedStation(null);
                      setUserLocation(null);
                      setMaxDistance(0);
                    }}
                  >
                    {t("voterGuide.finder.clearSelection") || "Clear selection"}
                  </Button>
                );
              })()}
            </div>
          );
        })()}

        {(showSearch || showGps) && (
          <div className="relative z-20 mb-6 flex flex-col gap-3 sm:flex-row">
            {showSearch && (
              <div className="relative z-20 flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground z-10" />
                <Input
                  type="text"
                  placeholder={t("voterGuide.finder.searchPlaceholder")}
                  value={searchLocation}
                  onChange={(e) => {
                    setSearchLocation(e.target.value);
                    setShowSuggestions(true);
                    setHighlightedIndex(-1);
                    setLocationFilter(null);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSearch();
                      setShowSuggestions(false);
                    } else if (e.key === "Escape") {
                      setShowSuggestions(false);
                    }
                  }}
                  className="pl-10 h-12"
                />
                {showSuggestions && searchLocation.trim().length >= 1 && searchLocation !== "Current Location" && (() => {
                  const q = searchLocation.toLowerCase();
                  const suggestions = (pollingStations || []).filter((s) =>
                    s.name.toLowerCase().includes(q) ||
                    s.address.toLowerCase().includes(q) ||
                    s.federal_state?.toLowerCase().includes(q) ||
                    s.region?.toLowerCase().includes(q) ||
                    s.city?.toLowerCase().includes(q)
                  ).slice(0, 8);
                  return (
                    <div ref={suggestionsRef} className="absolute left-0 right-0 top-full z-[1100] mt-1 max-h-72 overflow-auto rounded-md border border-border bg-popover text-popover-foreground shadow-lg">
                      {suggestions.length === 0 ? (
                        <div className="px-4 py-3 text-sm text-muted-foreground">
                          {t("voterGuide.finder.noStationsFound") || "No stations found"}
                        </div>
                      ) : (
                        suggestions.map((s, i) => (
                          <button
                            key={s.id}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                              setSearchLocation(s.name);
                              setSelectedStation(s);
                              setShowResults(true);
                              setShowSuggestions(false);
                            }}
                            onMouseEnter={() => setHighlightedIndex(i)}
                            className={`w-full text-left px-3 py-2.5 flex items-start gap-3 border-b border-border last:border-b-0 transition-colors ${
                              i === highlightedIndex ? "bg-accent text-accent-foreground" : "hover:bg-accent/50"
                            }`}
                          >
                            <MapPin className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="font-semibold text-sm truncate">{s.name}</div>
                              {(s.region || s.city || s.address) && (
                                <div className="text-xs text-muted-foreground truncate">
                                  {[s.city, s.region].filter(Boolean).join(" • ") || s.address}
                                </div>
                              )}
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  );
                })()}
              </div>
            )}
            {showSearch && (
              <Button onClick={handleSearch} size="lg">
                {t("voterGuide.finder.search")}
              </Button>
            )}
            {showGps && (
              <Button onClick={handleUseLocation} variant="outline" size="lg" disabled={isLocating}>
                {isLocating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Navigation className="h-4 w-4 mr-2" />}
                {isLocating ? t("voterGuide.finder.locating") : t("voterGuide.finder.useGps")}
              </Button>
            )}
          </div>
        )}

        {showDistance && userLocation && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6 p-4 rounded-lg bg-muted/50 border border-border">
            <div className="flex items-center gap-2 min-w-fit">
              <Navigation className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-foreground">{t("voterGuide.finder.maxDistance")}</span>
              <span className="text-sm font-bold text-primary min-w-[50px]">{getDistanceLabel(maxDistance)}</span>
            </div>
            <div className="flex-1 flex items-center gap-3">
              <span className="text-xs text-muted-foreground">{t("voterGuide.finder.all")}</span>
              <Slider
                value={[distanceOptions.indexOf(maxDistance)]}
                onValueChange={(value) => setMaxDistance(distanceOptions[value[0]])}
                max={distanceOptions.length - 1}
                step={1}
                className="flex-1"
              />
              <span className="text-xs text-muted-foreground">100km</span>
            </div>
            {maxDistance > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setMaxDistance(0)}>
                {t("voterGuide.finder.clear")}
              </Button>
            )}
          </div>
        )}

        {viewMode === "map" && (
          <div className="relative z-0 overflow-hidden border border-border -mx-6 sm:mx-0 rounded-none sm:rounded-lg lg:-mx-0" style={{ height: `${mapHeight}px` }}>
            <Suspense fallback={
              <div className="h-full flex items-center justify-center bg-muted/50">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            }>
              <PollingStationMap
                stations={((locationFilter || searchLocation || userLocation) ? (filteredStations || []) : (pollingStations || [])) as never}
                selectedStation={selectedStation as never}
                onStationSelect={(s) => setSelectedStation(s as PollingStation)}
                onStationDeselect={() => setSelectedStation(null)}
                userLocation={userLocation}
                focusKey={locationFilter ? `${locationFilter.type}:${locationFilter.value}` : "all"}
                defaultZoom={defaultZoom}
                colorBy={colorBy}
              />
            </Suspense>
          </div>
        )}

        {viewMode === "list" && showResults && (
          <div className="space-y-4 animate-fade-in">
            <h3 className="font-semibold text-foreground">
              {filteredStations?.length === 0
                ? t("voterGuide.finder.noStationsFound")
                : `${t("voterGuide.finder.nearbyStations")} (${filteredStations?.length})`}
            </h3>
            {loadingStations ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              filteredStations?.map((station) => (
                <div
                  key={station.id}
                  ref={(el) => { stationRefs.current[station.id] = el; }}
                  className={`border rounded-lg p-4 transition-colors cursor-pointer ${
                    selectedStation?.id === station.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                  }`}
                  onClick={() => setSelectedStation(station)}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold text-foreground">{station.name}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{station.address}</p>
                      <div className="flex flex-wrap items-center gap-4 mt-3 text-sm">
                        {station.distance !== null && (
                          <span className="flex items-center gap-1 text-primary font-medium">
                            <Navigation className="h-4 w-4" />
                            {station.distance < 1
                              ? `${Math.round(station.distance * 1000)}m ${t("voterGuide.finder.away")}`
                              : `${station.distance.toFixed(1)}km ${t("voterGuide.finder.away")}`}
                          </span>
                        )}
                        {(station.region || station.city) && (
                          <span className="flex items-center gap-1 text-info">
                            <MapPin className="h-4 w-4" />
                            {[station.region, station.city].filter(Boolean).join(", ")}
                          </span>
                        )}
                        {station.hours && (
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            {station.hours}
                          </span>
                        )}
                        {station.phone && (
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <Phone className="h-4 w-4" />
                            {station.phone}
                          </span>
                        )}
                        {station.capacity && (
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            <span className={
                              station.capacity === "Low" ? "text-success" :
                              station.capacity === "Medium" ? "text-warning" : "text-destructive"
                            }>
                              {station.capacity} {t("voterGuide.finder.capacity")}
                            </span>
                          </span>
                        )}
                        {!!station.registered && station.registered > 0 && (
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <span aria-hidden>👥</span>
                            {t("voterGuide.finder.registered")}: {station.registered.toLocaleString()}
                          </span>
                        )}
                        {!!station.voted && station.voted > 0 && (
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <span aria-hidden>🗳</span>
                            {t("voterGuide.finder.voted")}: {station.voted.toLocaleString()}
                          </span>
                        )}
                        {(() => {
                          const turnout = station.registered && station.registered > 0 && station.voted && station.voted > 0
                            ? Math.round((station.voted / station.registered) * 100)
                            : 0;
                          return turnout > 0 ? (
                            <span className="flex items-center gap-1 text-sm">
                              <span aria-hidden>📊</span>
                              <span className={
                                turnout < 40 ? "text-red-600" : turnout <= 70 ? "text-yellow-600" : "text-green-600"
                              }>
                                {t("voterGuide.finder.turnout")}: {turnout}%
                              </span>
                            </span>
                          ) : null;
                        })()}
                      </div>
                    </div>
                    {station.latitude && station.longitude && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(
                            `https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`,
                            "_blank"
                          );
                        }}
                      >
                        {t("voterGuide.finder.getDirections")}
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {viewMode === "list" && !showResults && (
          <div className="text-center py-8 text-muted-foreground">
            <MapPin className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>{t("voterGuide.finder.searchPrompt")}</p>
          </div>
        )}
      </div>
    </section>
  );
}
