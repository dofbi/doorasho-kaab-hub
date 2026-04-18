import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  MapPin,
  Calendar,
  Award,
  User,
  Briefcase,
  GraduationCap,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ImageLightbox } from "@/components/shared/ImageLightbox";
import { Maximize2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { sanitizeHtml } from "@/lib/sanitize";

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

interface AmbassadorsArchiveSectionProps {
  title?: string | null;
  content?: string | null;
  settings: Record<string, unknown>;
}

export function AmbassadorsArchiveSection({
  title,
  content,
  settings,
}: AmbassadorsArchiveSectionProps) {
  const { language } = useLanguage();
  const isSo = language === "so";
  const t = (en: string, so: string) => (isSo ? so || en : en);

  const limit = (settings.limit as number) || 8;
  const columns = (settings.columns as 2 | 3 | 4) || 4;
  const showSearch = (settings.show_search as boolean) || false;
  const showRegionFilter = (settings.show_region_filter as boolean) || false;
  const showViewAll = (settings.show_view_all as boolean) !== false;
  const viewAllLabel = (settings.view_all_label as string) || "View all ambassadors";
  const viewAllLabelSo = (settings.view_all_label_so as string) || "Eeg dhammaan safiirrada";

  const [search, setSearch] = useState("");
  const [region, setRegion] = useState<string>("all");
  const [selected, setSelected] = useState<Ambassador | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const { data: ambassadors = [], isLoading } = useQuery({
    queryKey: ["ambassadors-public-section"],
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
    if (showSearch && search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (a) =>
          a.full_name.toLowerCase().includes(q) ||
          a.city?.toLowerCase().includes(q) ||
          a.region?.toLowerCase().includes(q)
      );
    }
    if (showRegionFilter && region !== "all") {
      list = list.filter((a) => a.region === region || a.city === region);
    }
    return list.slice(0, limit);
  }, [ambassadors, search, region, limit, showSearch, showRegionFilter]);

  const colsClass =
    columns === 2
      ? "sm:grid-cols-2"
      : columns === 3
        ? "sm:grid-cols-2 lg:grid-cols-3"
        : "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

  return (
    <section className="py-12 lg:py-16 bg-muted">
      <div className="container-app bg-primary-foreground">
        {(title || content) && (
          <div className="text-center mb-10 max-w-3xl mx-auto">
            {title && (
              <h2 className="text-3xl md:text-4xl font-bold mb-3">{title}</h2>
            )}
            {content && (
              <div
                className="text-muted-foreground text-lg prose prose-sm max-w-none mx-auto dark:prose-invert"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }}
              />
            )}
          </div>
        )}

        {(showSearch || showRegionFilter) && (
          <div className="flex flex-col md:flex-row gap-3 mb-8 p-4 rounded-2xl bg-card border border-border/60 shadow-elevation-1">
            {showSearch && (
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t("Search by name, city, or region…", "Ka raadi magac, magaalo, ama gobol…")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            )}
            {showRegionFilter && (
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger className="md:w-56">
                  <SelectValue placeholder={t("All regions", "Dhammaan gobollada")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("All regions", "Dhammaan gobollada")}</SelectItem>
                  {regions.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        )}

        {isLoading ? (
          <div className={`grid grid-cols-1 ${colsClass} gap-6`}>
            {Array.from({ length: limit }).map((_, i) => (
              <div key={i} className="h-80 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              {t("No ambassadors found.", "Wax safiir ah lama helin.")}
            </p>
          </div>
        ) : (
          <div className={`grid grid-cols-1 ${colsClass} gap-6`}>
            <AnimatePresence mode="popLayout">
              {filtered.map((a, i) => {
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
        )}

        {showViewAll && (
          <div className="text-center mt-10">
            <Button asChild size="lg" variant="outline">
              <Link to="/ambassadors/archive">
                {isSo ? viewAllLabelSo : viewAllLabel}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        )}
      </div>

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
              <div className="relative aspect-square bg-gradient-to-br from-primary/20 to-secondary/20">
                {selected.photo_url ? (
                  <>
                    <img
                      src={selected.photo_url}
                      alt={selected.full_name}
                      className="w-full h-full object-contain bg-muted/30 cursor-zoom-in"
                      onClick={() => setLightboxOpen(true)}
                    />
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      className="absolute top-3 right-3 h-9 w-9 rounded-full bg-background/70 hover:bg-background/90 backdrop-blur-sm flex items-center justify-center shadow-elevation-2 transition"
                      aria-label={t("View full photo", "Eeg sawirka oo dhan")}
                    >
                      <Maximize2 className="h-4 w-4" />
                    </button>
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
                        <div className="font-semibold line-clamp-1">{selected.occupation}</div>
                      </div>
                    </div>
                  )}
                  {selected.education && (
                    <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/40">
                      <GraduationCap className="h-4 w-4 text-primary shrink-0" />
                      <div className="text-sm min-w-0">
                        <div className="text-muted-foreground text-xs">{t("Education", "Waxbarasho")}</div>
                        <div className="font-semibold line-clamp-1">{selected.education}</div>
                      </div>
                    </div>
                  )}
                </div>

                {selected.motivation && (
                  <div className="mb-4">
                    <h3 className="font-semibold mb-1.5 text-sm">{t("About", "Ku saabsan")}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                      {selected.motivation}
                    </p>
                  </div>
                )}

                {selected.experience && (
                  <div>
                    <h3 className="font-semibold mb-1.5 text-sm">{t("Experience", "Khibrad")}</h3>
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
    </section>
  );
}
