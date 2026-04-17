import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, GripVertical, ArrowUp, ArrowDown } from "lucide-react";
import { ImageUploadButton } from "./ImageUploadButton";

export interface EventItem {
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

interface Props {
  events: EventItem[];
  onChange: (events: EventItem[]) => void;
}

export function EventsCarouselEditor({ events, onChange }: Props) {
  const add = () =>
    onChange([
      ...events,
      {
        title: "",
        title_so: "",
        description: "",
        description_so: "",
        image: "",
        date: "",
        time: "",
        location: "",
        location_so: "",
        link: "",
      },
    ]);
  const update = (i: number, p: Partial<EventItem>) =>
    onChange(events.map((e, idx) => (idx === i ? { ...e, ...p } : e)));
  const remove = (i: number) => onChange(events.filter((_, idx) => idx !== i));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= events.length) return;
    const next = [...events];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Events</Label>
        <Button type="button" variant="outline" size="sm" onClick={add}>
          <Plus className="h-4 w-4 mr-1" /> Add Event
        </Button>
      </div>

      {events.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          No events yet. Click "Add Event" to start.
        </p>
      ) : (
        <div className="space-y-3">
          {events.map((ev, i) => (
            <Card key={i}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Event {i + 1}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button type="button" variant="ghost" size="icon" onClick={() => move(i, -1)} disabled={i === 0}>
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => move(i, 1)} disabled={i === events.length - 1}>
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(i)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>

                <Tabs defaultValue="english">
                  <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                    <TabsTrigger value="english">English</TabsTrigger>
                    <TabsTrigger value="somali">Somali</TabsTrigger>
                  </TabsList>
                  <TabsContent value="english" className="mt-3 space-y-3">
                    <div className="space-y-2">
                      <Label>Title</Label>
                      <Input
                        value={ev.title}
                        onChange={(e) => update(i, { title: e.target.value })}
                        placeholder="Event title"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={ev.description || ""}
                        onChange={(e) => update(i, { description: e.target.value })}
                        rows={2}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Location</Label>
                      <Input
                        value={ev.location || ""}
                        onChange={(e) => update(i, { location: e.target.value })}
                        placeholder="Mogadishu, Somalia"
                      />
                    </div>
                  </TabsContent>
                  <TabsContent value="somali" className="mt-3 space-y-3">
                    <div className="space-y-2">
                      <Label>Title (Somali)</Label>
                      <Input
                        value={ev.title_so || ""}
                        onChange={(e) => update(i, { title_so: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Description (Somali)</Label>
                      <Textarea
                        value={ev.description_so || ""}
                        onChange={(e) => update(i, { description_so: e.target.value })}
                        rows={2}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Location (Somali)</Label>
                      <Input
                        value={ev.location_so || ""}
                        onChange={(e) => update(i, { location_so: e.target.value })}
                      />
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label>Image URL</Label>
                    <ImageUploadButton
                      folder="events"
                      onUploaded={(url) => update(i, { image: url })}
                    />
                  </div>
                  {ev.image && (
                    <img
                      src={ev.image}
                      alt=""
                      className="h-24 w-full max-w-[200px] rounded-lg object-cover border"
                    />
                  )}
                  <Input
                    value={ev.image || ""}
                    onChange={(e) => update(i, { image: e.target.value })}
                    placeholder="https://... or upload"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input
                      type="date"
                      value={ev.date || ""}
                      onChange={(e) => update(i, { date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Time</Label>
                    <Input
                      value={ev.time || ""}
                      onChange={(e) => update(i, { time: e.target.value })}
                      placeholder="3:00 PM"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Link (optional)</Label>
                  <Input
                    value={ev.link || ""}
                    onChange={(e) => update(i, { link: e.target.value })}
                    placeholder="/events/registration"
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
