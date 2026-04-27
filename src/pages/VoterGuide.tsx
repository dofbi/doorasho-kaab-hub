import { useState } from "react";
import { format } from "date-fns";
import {
  Download,
  FileText,
  CheckCircle2,
  Settings as SettingsIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Layout } from "@/components/layout/Layout";
import { useLanguage } from "@/contexts/LanguageContext";
import { useVoterGuidePageSettings } from "@/hooks/useSiteSettings";
import { useSystemPageSections, SYSTEM_PAGE_SLUGS } from "@/hooks/useSystemPageSections";
import { SectionRenderer } from "@/components/sections";
import { PollingStationFinderSection } from "@/components/sections/PollingStationFinderSection";
import { HeroSection } from "@/components/shared/HeroSection";

// Lazy load the map component to avoid SSR issues with Leaflet
const PollingStationMap = lazy(() => 
  import("@/components/voter-guide/PollingStationMap").then(module => ({
    default: module.PollingStationMap
  }))
);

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

export default function VoterGuide() {
  const { language, t } = useLanguage();
  const { isAdmin } = useAuth();
  const { data: pageSettings } = useVoterGuidePageSettings();
  const { data: additionalSections = [] } = useSystemPageSections(SYSTEM_PAGE_SLUGS["voter-guide"]);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  // Get localized text helper
  const getText = (en: string | undefined, so: string | undefined) => {
    return language === "so" && so ? so : en || "";
  };

  const hero = pageSettings?.hero;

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
      <PollingStationFinderSection
        settings={{
          default_view: pageSettings?.default_view,
          map_height: pageSettings?.map_height,
          default_zoom: pageSettings?.default_zoom,
        }}
      />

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
