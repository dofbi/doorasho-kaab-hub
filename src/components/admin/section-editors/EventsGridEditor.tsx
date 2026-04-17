import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EventsCarouselEditor, type EventItem } from "./EventsCarouselEditor";

interface Props {
  events: EventItem[];
  onChange: (events: EventItem[]) => void;
  columns: 2 | 3 | 4;
  onColumnsChange: (cols: 2 | 3 | 4) => void;
  showTabs: boolean;
  onShowTabsChange: (v: boolean) => void;
}

export function EventsGridEditor({
  events,
  onChange,
  columns,
  onColumnsChange,
  showTabs,
  onShowTabsChange,
}: Props) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Columns</Label>
          <Select value={String(columns)} onValueChange={(v) => onColumnsChange(Number(v) as 2 | 3 | 4)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="2">2 columns</SelectItem>
              <SelectItem value="3">3 columns</SelectItem>
              <SelectItem value="4">4 columns</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center justify-between rounded-lg border p-3">
          <div>
            <Label>Show Upcoming/Past tabs</Label>
            <p className="text-xs text-muted-foreground">Auto-split events by date</p>
          </div>
          <Switch checked={showTabs} onCheckedChange={onShowTabsChange} />
        </div>
      </div>
      <EventsCarouselEditor events={events} onChange={onChange} />
    </div>
  );
}
