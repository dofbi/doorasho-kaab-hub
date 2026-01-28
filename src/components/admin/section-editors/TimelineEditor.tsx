import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, GripVertical } from "lucide-react";

interface TimelineEvent {
  date: string;
  date_so?: string;
  title: string;
  title_so?: string;
  description: string;
  description_so?: string;
  icon?: string;
}

interface TimelineEditorProps {
  events: TimelineEvent[];
  onChange: (events: TimelineEvent[]) => void;
  layout?: 'vertical' | 'horizontal';
  onLayoutChange?: (layout: 'vertical' | 'horizontal') => void;
}

const ICON_OPTIONS = [
  "Circle", "Star", "Flag", "Check", "Award", "Calendar", "Clock", "Target",
  "Rocket", "Zap", "Heart", "Bookmark", "MapPin", "Bell", "Gift", "Trophy"
];

export function TimelineEditor({ events, onChange, layout, onLayoutChange }: TimelineEditorProps) {
  const addEvent = () => {
    onChange([...events, { date: "", date_so: "", title: "", title_so: "", description: "", description_so: "", icon: "Circle" }]);
  };

  const updateEvent = (index: number, updates: Partial<TimelineEvent>) => {
    const updated = events.map((event, i) => (i === index ? { ...event, ...updates } : event));
    onChange(updated);
  };

  const removeEvent = (index: number) => {
    onChange(events.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Timeline Events</Label>
        <Button type="button" variant="outline" size="sm" onClick={addEvent}>
          <Plus className="h-4 w-4 mr-1" />
          Add Event
        </Button>
      </div>

      {onLayoutChange && (
        <div className="space-y-2">
          <Label>Layout</Label>
          <Select value={layout || 'vertical'} onValueChange={(value) => onLayoutChange(value as 'vertical' | 'horizontal')}>
            <SelectTrigger className="w-[200px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="vertical">Vertical</SelectItem>
              <SelectItem value="horizontal">Horizontal</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {events.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          No events yet. Click "Add Event" to get started.
        </p>
      ) : (
        <div className="space-y-3">
          {events.map((event, index) => (
            <Card key={index}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Event {index + 1}</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeEvent(index)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>

                <Tabs defaultValue="english" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                    <TabsTrigger value="english">English</TabsTrigger>
                    <TabsTrigger value="somali">Somali</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="english" className="space-y-3 mt-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Date</Label>
                        <Input
                          value={event.date}
                          onChange={(e) => updateEvent(index, { date: e.target.value })}
                          placeholder="e.g., January 2024"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Title</Label>
                        <Input
                          value={event.title}
                          onChange={(e) => updateEvent(index, { title: e.target.value })}
                          placeholder="Event title"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={event.description}
                        onChange={(e) => updateEvent(index, { description: e.target.value })}
                        placeholder="Event description..."
                        rows={2}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="somali" className="space-y-3 mt-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Date (Somali)</Label>
                        <Input
                          value={event.date_so || ""}
                          onChange={(e) => updateEvent(index, { date_so: e.target.value })}
                          placeholder="e.g., Janaayo 2024"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Title (Somali)</Label>
                        <Input
                          value={event.title_so || ""}
                          onChange={(e) => updateEvent(index, { title_so: e.target.value })}
                          placeholder="Cinwaanka dhacdada"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Description (Somali)</Label>
                      <Textarea
                        value={event.description_so || ""}
                        onChange={(e) => updateEvent(index, { description_so: e.target.value })}
                        placeholder="Sharaxaadda dhacdada..."
                        rows={2}
                      />
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="space-y-2 pt-2 border-t">
                  <Label>Icon (shared)</Label>
                  <Select
                    value={event.icon || "Circle"}
                    onValueChange={(value) => updateEvent(index, { icon: value })}
                  >
                    <SelectTrigger className="w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ICON_OPTIONS.map((icon) => (
                        <SelectItem key={icon} value={icon}>
                          {icon}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
