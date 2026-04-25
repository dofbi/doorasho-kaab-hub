import { useState, Suspense, lazy, useRef, useEffect } from "react";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { 
  MapPin, 
  Download, 
  FileText, 
  Search,
  Navigation,
  Clock,
  Phone,
  Users,
  CheckCircle2,
  Loader2,
  List,
  Map,
  Settings as SettingsIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { Layout } from "@/components/layout/Layout";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { useVoterGuidePageSettings } from "@/hooks/useSiteSettings";
import { useSystemPageSections, SYSTEM_PAGE_SLUGS } from "@/hooks/useSystemPageSections";
import { SectionRenderer } from "@/components/sections";
import { HeroSection } from "@/components/shared/HeroSection";

// Lazy load the map component to avoid SSR issues with Leaflet
const PollingStationMap = lazy(() => 
  import("@/components/voter-guide/PollingStationMap").then(module => ({
    default: module.PollingStationMap
  }))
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
}

interface VoterGuideItem {
  id: string;
  title: string;
  excerpt: string | null;
  category: string | null;
  metadata: {
    file_url?: string;
    file_size?: string;
    file_type?: string;
  } | null;
}

// Haversine formula to calculate distance between two points in km
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export default function VoterGuide() {
  const { language, t } = useLanguage();
  const { isAdmin } = useAuth();
  const { data: pageSettings } = useVoterGuidePageSettings();
  const { data: additionalSections = [] } = useSystemPageSections(SYSTEM_PAGE_SLUGS["voter-guide"]);
  const [searchLocation, setSearchLocation] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const userToggledViewRef = useRef(false);
  useEffect(() => {
    if (!userToggledViewRef.current && pageSettings?.default_view) {
      setViewMode(pageSettings.default_view);
    }
  }, [pageSettings?.default_view]);
  const [selectedStation, setSelectedStation] = useState<PollingStation | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [maxDistance, setMaxDistance] = useState<number>(0);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [locationFilter, setLocationFilter] = useState<{ type: "federal_state" | "region" | "city"; value: string } | null>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Get localized text helper
  const getText = (en: string | undefined, so: string | undefined) => {
    return language === "so" && so ? so : en || "";
  };

  const hero = pageSettings?.hero;

  // Distance filter options in km
  const distanceOptions = [0, 5, 10, 25, 50, 100];
  const getDistanceLabel = (value: number) => value === 0 ? "All" : `${value}km`;

  // Extract documents from page sections (documents added via System Page Section Manager)
  const sectionDocuments = additionalSections
    .filter(section => section.section_type === 'documents')
    .flatMap(section => {
      const settings = section.settings as Record<string, any>;
      return (settings?.documents || []).map((doc: any, index: number) => ({
        id: `${section.id}-${index}`,
        title: doc.title || '',
        title_so: doc.title_so,
        description: doc.description,
        description_so: doc.description_so,
        file_url: doc.file_url,
        file_type: doc.file_type,
        file_size: doc.file_size,
        source: doc.source,
        source_so: doc.source_so,
        source_url: doc.source_url,
        updated_date: doc.updated_date,
      }));
    });

  // Extract checklist items from page sections (checklist added via System Page Section Manager)
  const sectionChecklist = additionalSections
    .filter(section => section.section_type === 'checklist')
    .flatMap(section => {
      const settings = section.settings as Record<string, any>;
      return (settings?.items || []).map((item: any, index: number) => ({
        id: `${section.id}-${index}`,
        text: item.text || '',
        text_so: item.text_so,
        description: item.description,
        description_so: item.description_so,
        is_required: item.is_required,
      }));
    });

  // Fetch polling stations
  const { data: pollingStations, isLoading: loadingStations } = useQuery({
    queryKey: ["polling-stations-public"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("polling_stations")
        .select("id, name, address, federal_state, region, city, latitude, longitude, hours, phone, capacity")
        .eq("is_active", true)
        .order("name", { ascending: true });
      if (error) throw error;
      return data as PollingStation[];
    },
  });

  const handleSearch = () => {
    if (searchLocation.trim()) {
      setShowResults(true);
    }
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setSearchLocation("Current Location");
        setShowResults(true);
        setIsLocating(false);
      },
      (error) => {
        console.error("Geolocation error:", error);
        alert("Unable to get your location. Please check your browser permissions.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const toggleCheckItem = (id: string) => {
    const newChecked = new Set(checkedItems);
    if (newChecked.has(id)) {
      newChecked.delete(id);
    } else {
      newChecked.add(id);
    }
    setCheckedItems(newChecked);
  };

  const handleDownload = (url: string | undefined) => {
    if (url) {
      window.open(url, "_blank");
    }
  };

  const handleStationSelect = (station: PollingStation) => {
    setSelectedStation(station);
  };

  // Filter and sort stations based on search and user location
  const filteredStations = pollingStations
    ?.filter((station) => {
      if (!searchLocation || searchLocation === "Current Location") return true;
      const query = searchLocation.toLowerCase();
      return (
        station.name.toLowerCase().includes(query) ||
        station.address.toLowerCase().includes(query) ||
        station.federal_state?.toLowerCase().includes(query) ||
        station.region?.toLowerCase().includes(query) ||
        station.city?.toLowerCase().includes(query)
      );
    })
    ?.map((station) => {
      // Calculate distance if user location and station coordinates are available
      let distance: number | null = null;
      if (userLocation && station.latitude && station.longitude) {
        distance = calculateDistance(
          userLocation.lat,
          userLocation.lng,
          station.latitude,
          station.longitude
        );
      }
      return { ...station, distance };
    })
    ?.filter((station) => {
      // Apply distance filter if user has set a max distance
      if (maxDistance > 0 && station.distance !== null) {
        return station.distance <= maxDistance;
      }
      return true;
    })
    ?.sort((a, b) => {
      // Sort by distance if both have distances
      if (a.distance !== null && b.distance !== null) {
        return a.distance - b.distance;
      }
      // Stations with distance come first
      if (a.distance !== null) return -1;
      if (b.distance !== null) return 1;
      // Fall back to alphabetical
      return a.name.localeCompare(b.name);
    });

  return (
    <Layout>
      {/* Hero */}
      <HeroSection hero={hero}>
          <h1 className="text-3xl lg:text-4xl font-bold">{getText(hero?.title, hero?.title_so) || "Voter Guide"}</h1>
          <p className="mt-2 text-white/90 max-w-2xl">
            {getText(hero?.subtitle, hero?.subtitle_so) || "Everything you need to know before election day. Find your polling station, download essential documents, and prepare to vote."}
          </p>
      </HeroSection>

      {/* Polling Station Finder */}
      <section className="container-app py-8 lg:py-12">
        <div className="card-elevated p-6 lg:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-info/10 text-info flex items-center justify-center">
                <MapPin className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">{t("voterGuide.finder.title")}</h2>
                <p className="text-sm text-muted-foreground">{t("voterGuide.finder.subtitle")}</p>
              </div>
            </div>
            
            {/* View Toggle */}
            <Tabs value={viewMode} onValueChange={(v) => { userToggledViewRef.current = true; setViewMode(v as "list" | "map"); }}>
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

          {/* Quick filter dropdowns - federal states, regions, and cities */}
          {pollingStations && pollingStations.length > 0 && (() => {
            const countBy = (key: "federal_state" | "region" | "city") => {
              const counts: Record<string, number> = {};
              pollingStations.forEach((s) => {
                const v = s[key];
                if (v && v.trim()) counts[v] = (counts[v] || 0) + 1;
              });
              return Object.entries(counts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([name, count]) => ({ name, count }));
            };
            const topFederalStates = countBy("federal_state");
            const topRegions = countBy("region");
            const topCities = countBy("city");
            if (topFederalStates.length === 0 && topRegions.length === 0 && topCities.length === 0) return null;

            const matchValue = (list: { name: string }[]) =>
              list.find((o) => o.name.toLowerCase() === searchLocation.toLowerCase())?.name ?? "";

            const handleSelect = (val: string, type: "federal_state" | "region" | "city") => {
              if (val === "__clear__") {
                setSearchLocation("");
                setShowResults(false);
                setLocationFilter(null);
              } else {
                setSearchLocation(val);
                setShowResults(true);
                setLocationFilter({ type, value: val });
              }
              setShowSuggestions(false);
            };

            return (
              <div className="relative z-20 mb-4 flex flex-wrap gap-2 font-normal">
                {topFederalStates.length > 0 && (() => {
                  const sel = topFederalStates.find((o) => o.name === matchValue(topFederalStates));
                  return (
                     <Select value={matchValue(topFederalStates)} onValueChange={(v) => handleSelect(v, "federal_state")}>
                      <SelectTrigger className="h-9 w-auto min-w-[160px] text-sm font-bold text-foreground [&>span]:font-bold">
                        <SelectValue placeholder={t("voterGuide.finder.federalStates") || "Federal State/Region"}>
                          {sel && (
                            <span className="inline-flex items-center gap-1.5 font-bold">
                              <span className="font-bold">{sel.name}</span>
                              <span className="rounded-full bg-secondary px-1.5 py-0.5 text-xs font-bold text-secondary-foreground">{sel.count}</span>
                            </span>
                          )}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="z-[1000]">
                        <SelectItem value="__clear__" className="text-sm font-bold text-foreground focus:bg-secondary focus:text-secondary-foreground">
                          {t("voterGuide.finder.allFederalStates") || "All federal states/regions"}
                        </SelectItem>
                        {topFederalStates.map((federalState) => (
                          <SelectItem key={federalState.name} value={federalState.name} className={cn("text-sm text-foreground focus:bg-secondary focus:text-secondary-foreground", sel?.name === federalState.name ? "font-extrabold" : "font-bold")}>
                            {federalState.name.charAt(0).toUpperCase() + federalState.name.slice(1)} <span className="ml-1 text-xs font-bold text-muted-foreground">({federalState.count})</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  );
                })()}
                {topRegions.length > 0 && (() => {
                  const sel = topRegions.find((o) => o.name === matchValue(topRegions));
                  return (
                    <Select value={matchValue(topRegions)} onValueChange={(v) => handleSelect(v, "region")}>
                      <SelectTrigger className="h-9 w-auto min-w-[160px] text-sm font-bold text-foreground [&>span]:font-bold">
                        <SelectValue placeholder={t("voterGuide.finder.regions") || "Regions"}>
                          {sel && (
                            <span className="inline-flex items-center gap-1.5 font-bold">
                              <span className="font-bold">{sel.name}</span>
                              <span className="rounded-full bg-secondary px-1.5 py-0.5 text-xs font-bold text-secondary-foreground">{sel.count}</span>
                            </span>
                          )}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="z-[1000]">
                        <SelectItem value="__clear__" className="text-sm font-bold text-foreground focus:bg-secondary focus:text-secondary-foreground">
                          {t("voterGuide.finder.allRegions") || "All regions"}
                        </SelectItem>
                        {topRegions.map((r) => (
                          <SelectItem key={r.name} value={r.name} className={cn("text-sm text-foreground focus:bg-secondary focus:text-secondary-foreground", sel?.name === r.name ? "font-extrabold" : "font-bold")}>
                            {r.name} <span className="ml-1 text-xs font-bold text-muted-foreground">({r.count})</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  );
                })()}
                {topCities.length > 0 && (() => {
                  const sel = topCities.find((o) => o.name === matchValue(topCities));
                  return (
                    <Select value={matchValue(topCities)} onValueChange={(v) => handleSelect(v, "city")}>
                      <SelectTrigger className="h-9 w-auto min-w-[160px] text-sm font-bold text-foreground [&>span]:font-bold">
                        <SelectValue placeholder={t("voterGuide.finder.cities") || "Cities"}>
                          {sel && (
                            <span className="inline-flex items-center gap-1.5 font-bold">
                              <span className="font-bold">{sel.name}</span>
                              <span className="rounded-full bg-secondary px-1.5 py-0.5 text-xs font-bold text-secondary-foreground">{sel.count}</span>
                            </span>
                          )}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="z-[1000]">
                        <SelectItem value="__clear__" className="text-sm font-bold text-foreground focus:bg-secondary focus:text-secondary-foreground">
                          {t("voterGuide.finder.allCities") || "All cities"}
                        </SelectItem>
                        {topCities.map((c) => (
                          <SelectItem key={c.name} value={c.name} className={cn("text-sm text-foreground focus:bg-secondary focus:text-secondary-foreground", sel?.name === c.name ? "font-extrabold" : "font-bold")}>
                            {c.name} <span className="ml-1 text-xs font-bold text-muted-foreground">({c.count})</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  );
                })()}
              </div>
            );
          })()}

           <div className="relative z-20 mb-6 flex flex-col gap-3 sm:flex-row">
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
                  const suggestions = (pollingStations || []).filter((s) => {
                    const q = searchLocation.toLowerCase();
                    return q && (
                      s.name.toLowerCase().includes(q) ||
                      s.address.toLowerCase().includes(q) ||
                      s.federal_state?.toLowerCase().includes(q) ||
                      s.region?.toLowerCase().includes(q) ||
                      s.city?.toLowerCase().includes(q)
                    );
                  }).slice(0, 8);
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setHighlightedIndex((i) => Math.min(i + 1, suggestions.length - 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setHighlightedIndex((i) => Math.max(i - 1, 0));
                  } else if (e.key === "Enter") {
                    if (highlightedIndex >= 0 && suggestions[highlightedIndex]) {
                      e.preventDefault();
                      const s = suggestions[highlightedIndex];
                      setSearchLocation(s.name);
                      setSelectedStation(s);
                      setShowResults(true);
                      setShowSuggestions(false);
                    } else {
                      handleSearch();
                      setShowSuggestions(false);
                    }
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
                const highlight = (text: string) => {
                  const idx = text.toLowerCase().indexOf(q);
                  if (idx === -1) return text;
                  return (
                    <>
                      {text.slice(0, idx)}
                      <mark className="bg-primary/20 text-foreground rounded px-0.5">{text.slice(idx, idx + q.length)}</mark>
                      {text.slice(idx + q.length)}
                    </>
                  );
                };
                return (
                  <div
                    ref={suggestionsRef}
                    className="absolute left-0 right-0 top-full z-[1100] mt-1 max-h-72 overflow-auto rounded-md border border-border bg-popover text-popover-foreground shadow-lg"
                  >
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
                            setViewMode((m) => m); // keep mode
                          }}
                          onMouseEnter={() => setHighlightedIndex(i)}
                          className={`w-full text-left px-3 py-2.5 flex items-start gap-3 border-b border-border last:border-b-0 transition-colors ${
                            i === highlightedIndex ? "bg-accent text-accent-foreground" : "hover:bg-accent/50"
                          }`}
                        >
                          <MapPin className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-sm truncate">{highlight(s.name)}</div>
                            {(s.federal_state || s.region || s.city || s.address) && (
                              <div className="text-xs text-muted-foreground truncate">
                                {[s.city, s.region, s.federal_state].filter(Boolean).map((part, idx, arr) => (
                                  <span key={idx}>
                                    {highlight(part as string)}
                                    {idx < arr.length - 1 ? " • " : ""}
                                  </span>
                                ))}
                                {!s.city && !s.region && !s.federal_state && highlight(s.address)}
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
            <Button onClick={handleSearch} size="lg">
              {t("voterGuide.finder.search")}
            </Button>
            <Button onClick={handleUseLocation} variant="outline" size="lg" disabled={isLocating}>
              {isLocating ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Navigation className="h-4 w-4 mr-2" />
              )}
              {isLocating ? t("voterGuide.finder.locating") : t("voterGuide.finder.useGps")}
            </Button>
          </div>

          {/* Distance Filter - only show when user location is available */}
          {userLocation && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6 p-4 rounded-lg bg-muted/50 border border-border">
              <div className="flex items-center gap-2 min-w-fit">
                <Navigation className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-foreground">{t("voterGuide.finder.maxDistance")}</span>
                <span className="text-sm font-bold text-primary min-w-[50px]">
                  {getDistanceLabel(maxDistance)}
                </span>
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
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setMaxDistance(0)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {t("voterGuide.finder.clear")}
                </Button>
              )}
            </div>
          )}

          {/* Map View */}
          {viewMode === "map" && (
            <div
              className="relative z-0 overflow-hidden rounded-lg border border-border h-[55vh] min-h-[300px] max-h-[460px] sm:h-[var(--map-h)] sm:min-h-0 sm:max-h-none"
              style={{ ["--map-h" as never]: `${pageSettings?.map_height ?? 500}px` }}
            >
              <Suspense fallback={
                <div className="h-full flex items-center justify-center bg-muted/50">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              }>
                <PollingStationMap 
                  stations={locationFilter ? (filteredStations || []) : (pollingStations || [])} 
                  selectedStation={selectedStation}
                  onStationSelect={handleStationSelect}
                  userLocation={userLocation}
                  focusKey={locationFilter ? `${locationFilter.type}:${locationFilter.value}` : "all"}
                  defaultZoom={pageSettings?.default_zoom}
                />
              </Suspense>
            </div>
          )}

          {/* List View */}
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
              ) : filteredStations?.length === 0 ? (
                <p className="text-muted-foreground">{t("voterGuide.finder.noStationsMessage")}</p>
              ) : (
                filteredStations?.map((station) => (
                  <div 
                    key={station.id} 
                    className={`border rounded-lg p-4 transition-colors cursor-pointer ${
                      selectedStation?.id === station.id 
                        ? "border-primary bg-primary/5" 
                        : "border-border hover:border-primary/50"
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
                                : `${station.distance.toFixed(1)}km ${t("voterGuide.finder.away")}`
                              }
                            </span>
                          )}
                          {(station.federal_state || station.region || station.city) && (
                            <span className="flex items-center gap-1 text-info">
                              <MapPin className="h-4 w-4" />
                              [station.federal_state, station.region, station.city].filter(Boolean).join(", ")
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
                                station.capacity === "Low" 
                                  ? "text-success" 
                                  : station.capacity === "Medium" 
                                  ? "text-warning" 
                                  : "text-destructive"
                              }>
                                {station.capacity} {t("voterGuide.finder.capacity")}
                              </span>
                            </span>
                          )}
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

          {/* Initial state for list view */}
          {viewMode === "list" && !showResults && (
            <div className="text-center py-8 text-muted-foreground">
              <MapPin className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>{t("voterGuide.finder.searchPrompt")}</p>
            </div>
          )}
        </div>
      </section>

      {/* Voter Checklist & Documents */}
      {(isAdmin || sectionChecklist.length > 0 || sectionDocuments.length > 0) && (
      <section className="container-app pb-12 lg:pb-16">
        <div className={`grid gap-8 ${(isAdmin || (sectionChecklist.length > 0 && sectionDocuments.length > 0)) ? 'lg:grid-cols-2' : 'lg:grid-cols-1'}`}>
          {/* Checklist */}
          {(isAdmin || sectionChecklist.length > 0) && (
          <div className="card-elevated p-6">
            <div className="flex items-center justify-between mb-4 gap-2">
              <h2 className="text-xl font-bold text-foreground">{t("voterGuide.electionDayChecklist")}</h2>
              <div className="flex items-center gap-3">
                {sectionChecklist.length > 0 && (
                  <span className="text-sm text-muted-foreground">
                    {checkedItems.size === sectionChecklist.length 
                      ? t("voterGuide.checklistComplete")
                      : t("voterGuide.checklistProgress")
                          .replace("{checked}", String(checkedItems.size))
                          .replace("{total}", String(sectionChecklist.length))
                    }
                  </span>
                )}
                {isAdmin && (
                  <Button asChild size="sm" variant="outline">
                    <Link to="/admin/site-settings?tab=pages&page=voter-guide&sub=checklist">
                      <SettingsIcon className="h-4 w-4" />
                      Manage
                    </Link>
                  </Button>
                )}
              </div>
            </div>
            {sectionChecklist.length > 0 && (
              <div className="mb-6">
                <Progress 
                  value={(checkedItems.size / sectionChecklist.length) * 100} 
                  className="h-2"
                />
              </div>
            )}
            {sectionChecklist.length === 0 ? (
              <p className="text-muted-foreground">{t("voterGuide.noChecklistItems")}</p>
            ) : (
              <div className="space-y-3">
                {sectionChecklist.map((item) => {
                  const itemText = getText(item.text, item.text_so);
                  const itemDescription = getText(item.description, item.description_so);
                  return (
                    <div 
                      key={item.id} 
                      className="flex items-start gap-3 cursor-pointer group"
                      onClick={() => toggleCheckItem(item.id)}
                    >
                      <div className={`h-6 w-6 rounded-full border-2 transition-colors flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        checkedItems.has(item.id) 
                          ? "border-primary bg-primary" 
                          : "border-border group-hover:border-primary"
                      }`}>
                        <CheckCircle2 className={`h-4 w-4 transition-opacity ${
                          checkedItems.has(item.id) 
                            ? "text-primary-foreground opacity-100" 
                            : "text-primary opacity-0 group-hover:opacity-50"
                        }`} />
                      </div>
                      <div className="flex-1">
                        <span className={`text-foreground ${
                          checkedItems.has(item.id) ? "line-through text-muted-foreground" : ""
                        }`}>
                          {itemText}
                        </span>
                        {itemDescription && (
                          <p className="text-sm text-muted-foreground mt-1">{itemDescription}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          )}

          {/* Documents */}
          {(isAdmin || sectionDocuments.length > 0) && (
          <div className="card-elevated p-6">
            <div className="flex items-center justify-between mb-6 gap-2">
              <h2 className="text-xl font-bold text-foreground">{t("voterGuide.downloadableDocuments")}</h2>
              {isAdmin && (
                <Button asChild size="sm" variant="outline">
                  <Link to="/admin/site-settings?tab=pages&page=voter-guide&sub=documents">
                    <SettingsIcon className="h-4 w-4" />
                    Manage
                  </Link>
                </Button>
              )}
            </div>
            {sectionDocuments.length === 0 ? (
              <p className="text-muted-foreground">{t("voterGuide.noDocuments")}</p>
            ) : (
              <div className="space-y-3">
                {sectionDocuments.map((doc) => {
                  const docTitle = getText(doc.title, doc.title_so);
                  const docSource = getText(doc.source, doc.source_so);
                  return (
                    <div 
                      key={doc.id}
                      className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-primary/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-destructive/10 text-destructive flex items-center justify-center">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="font-medium text-foreground text-sm">{docTitle}</h4>
                          <p className="text-xs text-muted-foreground">
                            {doc.file_type || "PDF"} {doc.file_size ? `• ${doc.file_size}` : ""}
                          </p>
                          {docSource && (
                            <p className="text-xs mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                              <span className="text-primary/70">Source:</span>
                              {doc.source_url ? (
                                <a 
                                  href={doc.source_url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="font-semibold hover:underline"
                                >
                                  {docSource}
                                </a>
                              ) : (
                                <span className="font-semibold">{docSource}</span>
                              )}
                            </p>
                          )}
                          {doc.updated_date && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {language === 'so' ? 'La cusbooneysiiyey' : 'Updated'}: {format(new Date(doc.updated_date), 'PP')}
                            </p>
                          )}
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleDownload(doc.file_url)}
                        disabled={!doc.file_url}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          )}
        </div>
      </section>
      )}

      {/* Additional Sections from Page Builder (excluding documents and checklist which are shown in the cards above) */}
      {additionalSections
        .filter(section => section.section_type !== 'documents' && section.section_type !== 'checklist')
        .map(section => (
          <SectionRenderer key={section.id} section={section} />
        ))}
    </Layout>
  );
}
