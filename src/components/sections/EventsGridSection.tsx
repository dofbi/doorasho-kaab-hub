import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Clock, MapPin, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

interface EventItem {
  title: string;
  title_so?: string;
  description?: string;
  description_so?: string;
  image?: string;
  date?: string;
  time?: string;
  location?: string;
  location_so?: string;
  link?: string;
}

interface Settings {
  events?: EventItem[];
  columns?: 2 | 3 | 4;
  show_tabs?: boolean;
  background_color?: string;
}

interface Props {
  title: string | null;
  content: string | null;
  settings: Settings;
}

const columnsClass: Record<number, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
};

function EventCard({
  event,
  getField,
  language,
  index,
}: {
  event: EventItem;
  getField: (e: EventItem, f: "title" | "description" | "location") => string;
  language: string;
  index: number;
}) {
  const dateObj = event.date ? new Date(event.date) : null;
  const isUpcoming = dateObj ? dateObj >= new Date() : true;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4, delay: (index % 3) * 0.05 }}
    >
      <Card className="overflow-hidden h-full rounded-2xl border-border/50 shadow-md hover:shadow-2xl transition-all duration-300 group">
        <div className="relative aspect-[16/10] overflow-hidden bg-muted">
          {event.image ? (
            <img
              src={event.image}
              alt={getField(event, "title")}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/30 to-primary/5 flex items-center justify-center">
              <Calendar className="h-12 w-12 text-primary/40" />
            </div>
          )}
          {dateObj && (
            <div className="absolute top-3 left-3 bg-background/95 backdrop-blur-sm rounded-xl px-3 py-2 text-center shadow-lg min-w-[60px]">
              <div className="text-xs font-medium text-muted-foreground uppercase">
                {format(dateObj, "MMM")}
              </div>
              <div className="text-2xl font-bold text-primary leading-none">
                {format(dateObj, "d")}
              </div>
              <div className="text-[10px] font-medium text-muted-foreground mt-0.5">
                {format(dateObj, "yyyy")}
              </div>
            </div>
          )}
          <Badge
            variant={isUpcoming ? "default" : "secondary"}
            className="absolute top-3 right-3"
          >
            {isUpcoming
              ? language === "so" ? "Soo socda" : "Upcoming"
              : language === "so" ? "Hore" : "Past"}
          </Badge>
        </div>

        <div className="p-5 space-y-3">
          <h3 className="font-semibold text-lg leading-snug line-clamp-2 group-hover:text-primary transition-colors">
            {getField(event, "title")}
          </h3>
          {getField(event, "description") && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {getField(event, "description")}
            </p>
          )}
          <div className="flex flex-col gap-1.5 text-sm text-muted-foreground">
            {event.time && (
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                <span>{event.time}</span>
              </div>
            )}
            {getField(event, "location") && (
              <div className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="line-clamp-1">{getField(event, "location")}</span>
              </div>
            )}
          </div>
          {event.link && (
            <a
              href={event.link}
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline pt-1"
            >
              {language === "so" ? "Wax badan" : "Learn more"}
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </Card>
    </motion.div>
  );
}

export function EventsGridSection({ title, content, settings }: Props) {
  const { language } = useLanguage();
  const events = settings.events || [];
  const cols = settings.columns || 3;
  const showTabs = settings.show_tabs !== false;
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  const getField = (e: EventItem, field: "title" | "description" | "location") => {
    const so = `${field}_so` as keyof EventItem;
    return language === "so" && e[so] ? (e[so] as string) : (e[field] as string);
  };

  const { upcoming, past } = useMemo(() => {
    const now = new Date();
    const u: EventItem[] = [];
    const p: EventItem[] = [];
    events.forEach((e) => {
      const d = e.date ? new Date(e.date) : null;
      if (d && d < now) p.push(e);
      else u.push(e);
    });
    u.sort((a, b) =>
      (a.date ? new Date(a.date).getTime() : 0) -
      (b.date ? new Date(b.date).getTime() : 0)
    );
    p.sort((a, b) =>
      (b.date ? new Date(b.date).getTime() : 0) -
      (a.date ? new Date(a.date).getTime() : 0)
    );
    return { upcoming: u, past: p };
  }, [events]);

  if (events.length === 0) {
    return (
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          {title && <h2 className="text-3xl font-bold mb-4">{title}</h2>}
          <p className="text-muted-foreground">No events added yet.</p>
        </div>
      </section>
    );
  }

  const renderGrid = (list: EventItem[]) => (
    <div className={cn("grid grid-cols-1 gap-6", columnsClass[cols])}>
      {list.map((event, i) => (
        <EventCard
          key={i}
          event={event}
          getField={getField}
          language={language}
          index={i}
        />
      ))}
      {list.length === 0 && (
        <p className="col-span-full text-center text-muted-foreground py-12">
          {language === "so" ? "Ma jiraan dhacdooyin" : "No events to show"}
        </p>
      )}
    </div>
  );

  return (
    <section
      className="py-16 md:py-20"
      style={{ backgroundColor: settings.background_color }}
    >
      <div className="max-w-7xl mx-auto px-4">
        {(title || content) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-10 md:mb-14"
          >
            {title && (
              <h2 className="text-3xl md:text-4xl font-bold mb-3 tracking-tight">
                {title}
              </h2>
            )}
            {content && (
              <p className="text-muted-foreground max-w-2xl mx-auto">{content}</p>
            )}
          </motion.div>
        )}

        {showTabs ? (
          <Tabs value={tab} onValueChange={(v) => setTab(v as "upcoming" | "past")}>
            <TabsList className="mx-auto mb-8 grid w-full max-w-sm grid-cols-2">
              <TabsTrigger value="upcoming">
                {language === "so" ? "Soo socda" : "Upcoming"} ({upcoming.length})
              </TabsTrigger>
              <TabsTrigger value="past">
                {language === "so" ? "Hore" : "Past"} ({past.length})
              </TabsTrigger>
            </TabsList>
            <AnimatePresence mode="wait">
              <TabsContent key={tab} value={tab}>
                {renderGrid(tab === "upcoming" ? upcoming : past)}
              </TabsContent>
            </AnimatePresence>
          </Tabs>
        ) : (
          renderGrid(events)
        )}
      </div>
    </section>
  );
}
