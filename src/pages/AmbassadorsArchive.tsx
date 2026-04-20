import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Search, MapPin, Calendar, Award, User, X, Mail, Briefcase, GraduationCap, Maximize2 } from "lucide-react";
import { ImageLightbox } from "@/components/shared/ImageLightbox";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAmbassadorsArchivePageSettings } from "@/hooks/useSiteSettings";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

type Ambassador = {
  id: string;
  full_name: string;
  city: string | null;
  region: string | null;
  photo_url: string | null;
  motivation: string | null;
  experience: string | null;
  occupation: string | null;
  education: string | null;
  status: string | null;
  reviewed_at: string | null;
  created_at: string;
};

const DEFAULT_PAGE_SIZE = 12;

export default function AmbassadorsArchive() {
  const { language } = useLanguage();
  const isSo = language === "so";
  const t = (en: string, so: string) => (isSo ? so || en : en);
  const { data: pageSettings } = useAmbassadorsArchivePageSettings();

  const heroBadge = pageSettings?.hero ? t(pageSettings.hero.badge, pageSettings.hero.badge_so) : t("Ambassadors", "Safiirrada");
  const heroTitle = pageSettings?.hero ? t(pageSettings.hero.title, pageSettings.hero.title_so) : t("Ambassadors Archive", "Diiwaanka Safiirrada");
  const heroSubtitle = pageSettings?.hero
    ? t(pageSettings.hero.subtitle, pageSettings.hero.subtitle_so)
    : t("Meet the youth leaders driving civic awareness across Somalia.", "La kulan hoggaamiyeyaasha dhalinyarada ee horumarinaya wacyigelinta madaniga Soomaaliya.");
  const searchPh = pageSettings?.filters
    ? t(pageSettings.filters.search_placeholder, pageSettings.filters.search_placeholder_so)
    : t("Search by name, city, or region…", "Ka raadi magac, magaalo, ama gobol…");
  const allRegionsLabel = pageSettings?.filters
    ? t(pageSettings.filters.all_regions_label, pageSettings.filters.all_regions_label_so)
    : t("All regions", "Dhammaan gobollada");
  const showSort = pageSettings?.filters?.show_sort ?? true;
  const emptyMsg = pageSettings?.empty_state
    ? t(pageSettings.empty_state.message, pageSettings.empty_state.message_so)
    : t("No ambassadors found.", "Wax safiir ah lama helin.");
  const PAGE_SIZE = pageSettings?.page_size ?? DEFAULT_PAGE_SIZE;

  useDocumentMeta({
    title: `${heroTitle} — DoorashoKaab`,
    description: heroSubtitle,
  });

  const [search, setSearch] = useState("");
  const [region, setRegion] = useState<string>("all");
  const [sort, setSort] = useState<string>("newest");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<Ambassador | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const { data: ambassadors = [], isLoading } = useQuery({
    queryKey: ["ambassadors-public"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("ambassadors_public")
        .select("*")
        .order("reviewed_at", { ascending: false, nullsFirst: false });
      if (error) throw error;
      return (data ?? []) as Ambassador[];
    },
  });

  const regions = useMemo(() => {
    const set = new Set<string>();
    ambassadors.forEach((a) => {
      if (a.region) set.add(a.region);
      else if (a.city) set.add(a.city);
    });
    return Array.from(set).sort();
  }, [ambassadors]);

  const filtered = useMemo(() => {
    let list = [...ambassadors];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (a) =>
          a.full_name.toLowerCase().includes(q) ||
          a.city?.toLowerCase().includes(q) ||
          a.region?.toLowerCase().includes(q)
      );
    }
    if (region !== "all") {
      list = list.filter((a) => a.region === region || a.city === region);
    }
    switch (sort) {
      case "oldest":
        list.sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at));
        break;
      case "az":
        list.sort((a, b) => a.full_name.localeCompare(b.full_name));
        break;
      case "za":
        list.sort((a, b) => b.full_name.localeCompare(a.full_name));
        break;
      default:
        list.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
    }
    return list;
  }, [ambassadors, search, region, sort]);

  const shown = filtered.slice(0, visible);
  const hasMore = visible < filtered.length;

  return (
    <Layout>
      <HeroSection
        hero={{
          title: pageSettings?.hero?.title ?? "Ambassadors Archive",
          title_so: pageSettings?.hero?.title_so ?? "Diiwaanka Safiirrada",
          subtitle: pageSettings?.hero?.subtitle ?? "Meet the youth leaders driving civic awareness across Somalia.",
          subtitle_so: pageSettings?.hero?.subtitle_so ?? "La kulan hoggaamiyeyaasha dhalinyarada ee horumarinaya wacyigelinta madaniga Soomaaliya.",
          background_image: pageSettings?.hero?.background_image,
          overlay_color: pageSettings?.hero?.overlay_color,
          overlay_opacity: pageSettings?.hero?.overlay_opacity,
        }}
        className="py-16 lg:py-24"
      >
        <div className="max-w-3xl">
          {heroBadge && (
            <span className="inline-block mb-3 px-3 py-1 rounded-full bg-white/15 text-white/95 text-xs font-medium backdrop-blur">
              {heroBadge}
            </span>
          )}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-4">
            {heroTitle}
          </h1>
          <p className="text-xl text-white/90">
            {heroSubtitle}
          </p>
        </div>
      </HeroSection>

      <section className="py-12 lg:py-16 rounded-none bg-muted">
        <div className="container-app">
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-3 mb-10 p-4 rounded-2xl bg-card border border-border/60 shadow-elevation-1">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={searchPh}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={region} onValueChange={setRegion}>
              <SelectTrigger className="md:w-56">
                <SelectValue placeholder={allRegionsLabel} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{allRegionsLabel}</SelectItem>
                {regions.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {showSort && (
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger className="md:w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">{t("Newest first", "Kuwa cusub marka hore")}</SelectItem>
                  <SelectItem value="oldest">{t("Oldest first", "Kuwa hore marka hore")}</SelectItem>
                  <SelectItem value="az">{t("Name (A–Z)", "Magac (A–Z)")}</SelectItem>
                  <SelectItem value="za">{t("Name (Z–A)", "Magac (Z–A)")}</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Results */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-80 rounded-2xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {emptyMsg}
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <AnimatePresence mode="popLayout">
                  {shown.map((a, i) => {
                    const initials = a.full_name
                      .split(" ")
                      .map((p) => p[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase();
                    const joinYear = new Date(a.reviewed_at || a.created_at).getFullYear();
                    return (
                      <motion.div
                        key={a.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.35, delay: Math.min(i * 0.04, 0.3) }}
                      >
                        <Card className="group h-full overflow-hidden border-border/60 hover:border-primary/40 hover:shadow-elevation-3 hover:-translate-y-1 transition-all duration-300 rounded-2xl">
                          <div className="relative aspect-[4/3] bg-gradient-to-br from-primary/10 to-secondary/10 overflow-hidden">
                            {a.photo_url ? (
                              <img
                                src={a.photo_url}
                                alt={a.full_name}
                                loading="lazy"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Avatar className="h-24 w-24">
                                  <AvatarFallback className="text-2xl bg-primary/15 text-primary">
                                    {initials}
                                  </AvatarFallback>
                                </Avatar>
                              </div>
                            )}
                            <div className="absolute top-3 right-3">
                              <Badge className="bg-success text-success-foreground border-0 shadow-elevation-2">
                                {t("Active", "Firfircoon")}
                              </Badge>
                            </div>
                          </div>
                          <CardContent className="p-5">
                            <h3 className="font-bold text-lg leading-tight mb-1 line-clamp-1">
                              {a.full_name}
                            </h3>
                            <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-3">
                              <MapPin className="h-3.5 w-3.5" />
                              <span className="line-clamp-1">
                                {[a.city, a.region].filter(Boolean).join(", ") || t("Somalia", "Soomaaliya")}
                              </span>
                            </div>
                            {a.motivation && (
                              <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                                {a.motivation}
                              </p>
                            )}
                            <div className="flex items-center justify-between pt-3 border-t border-border/60">
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Calendar className="h-3.5 w-3.5" />
                                <span>{t("Joined", "Ku biiray")} {joinYear}</span>
                              </div>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-primary hover:text-primary"
                                onClick={() => setSelected(a)}
                              >
                                {t("View Details", "Eeg Faahfaahin")}
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>

              {hasMore && (
                <div className="text-center mt-10">
                  <Button size="lg" variant="outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                    {t("Load more", "Soo dheeri ku dar")}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Details modal */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-md p-0 overflow-hidden max-h-[85vh] overflow-y-auto">
          {selected && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
            >
              <DialogTitle className="sr-only">{selected.full_name}</DialogTitle>
              <div className="relative aspect-square bg-muted">
                {selected.photo_url ? (
                  <>
                    <img
                      src={selected.photo_url}
                      alt={selected.full_name}
                      className="w-full h-full object-contain cursor-zoom-in"
                      onClick={() => setLightboxOpen(true)}
                    />
                    <Button
                      size="icon"
                      variant="secondary"
                      className="absolute top-3 right-3 h-9 w-9 rounded-full shadow-elevation-2"
                      onClick={() => setLightboxOpen(true)}
                      aria-label={t("View full image", "Eeg sawirka oo dhan")}
                    >
                      <Maximize2 className="h-4 w-4" />
                    </Button>
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Avatar className="h-32 w-32">
                      <AvatarFallback className="text-4xl bg-primary/15 text-primary">
                        {selected.full_name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                )}
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="min-w-0">
                    <h2 className="text-xl font-bold mb-1 truncate">{selected.full_name}</h2>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4 shrink-0" />
                      <span className="truncate">
                        {[selected.city, selected.region].filter(Boolean).join(", ") ||
                          t("Somalia", "Soomaaliya")}
                      </span>
                    </div>
                  </div>
                  <Badge className="bg-success text-success-foreground border-0 shrink-0">
                    {t("Active", "Firfircoon")}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/40">
                    <Calendar className="h-4 w-4 text-primary shrink-0" />
                    <div className="text-sm min-w-0">
                      <div className="text-muted-foreground text-xs">{t("Joined", "Ku biiray")}</div>
                      <div className="font-semibold">
                        {new Date(selected.reviewed_at || selected.created_at).getFullYear()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/40">
                    <Award className="h-4 w-4 text-primary shrink-0" />
                    <div className="text-sm min-w-0">
                      <div className="text-muted-foreground text-xs">{t("Status", "Xaaladda")}</div>
                      <div className="font-semibold">{t("Active", "Firfircoon")}</div>
                    </div>
                  </div>
                  {selected.occupation && (
                    <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/40">
                      <Briefcase className="h-4 w-4 text-primary shrink-0" />
                      <div className="text-sm min-w-0">
                        <div className="text-muted-foreground text-xs">{t("Occupation", "Shaqada")}</div>
                        <div className="font-semibold truncate">{selected.occupation}</div>
                      </div>
                    </div>
                  )}
                  {selected.education && (
                    <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/40">
                      <GraduationCap className="h-4 w-4 text-primary shrink-0" />
                      <div className="text-sm min-w-0">
                        <div className="text-muted-foreground text-xs">{t("Education", "Waxbarasho")}</div>
                        <div className="font-semibold truncate">{selected.education}</div>
                      </div>
                    </div>
                  )}
                </div>

                {selected.motivation && (
                  <div className="mb-4">
                    <h3 className="font-semibold mb-2 text-sm">{t("About", "Ku saabsan")}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                      {selected.motivation}
                    </p>
                  </div>
                )}

                {selected.experience && (
                  <div className="mb-4">
                    <h3 className="font-semibold mb-2 text-sm">{t("Experience", "Khibrad")}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                      {selected.experience}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </DialogContent>
      </Dialog>

      {selected?.photo_url && (
        <ImageLightbox
          open={lightboxOpen}
          onOpenChange={setLightboxOpen}
          images={[{ src: selected.photo_url, alt: selected.full_name }]}
          index={0}
          onIndexChange={() => {}}
        />
      )}
    </Layout>
  );
}
