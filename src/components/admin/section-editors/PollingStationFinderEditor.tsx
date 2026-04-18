import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface PollingStationFinderEditorProps {
  defaultView: "list" | "map";
  onDefaultViewChange: (v: "list" | "map") => void;
  showFilters: boolean;
  onShowFiltersChange: (v: boolean) => void;
  showSearch: boolean;
  onShowSearchChange: (v: boolean) => void;
  showGps: boolean;
  onShowGpsChange: (v: boolean) => void;
  showDistance: boolean;
  onShowDistanceChange: (v: boolean) => void;
  maxTopItems: number;
  onMaxTopItemsChange: (v: number) => void;
  mapHeight: number;
  onMapHeightChange: (v: number) => void;
}

export function PollingStationFinderEditor({
  defaultView,
  onDefaultViewChange,
  showFilters,
  onShowFiltersChange,
  showSearch,
  onShowSearchChange,
  showGps,
  onShowGpsChange,
  showDistance,
  onShowDistanceChange,
  maxTopItems,
  onMaxTopItemsChange,
  mapHeight,
  onMapHeightChange,
}: PollingStationFinderEditorProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Default View</Label>
          <Select value={defaultView} onValueChange={(v) => onDefaultViewChange(v as "list" | "map")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="list">List View</SelectItem>
              <SelectItem value="map">Map View</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Top N Regions/Cities</Label>
          <Input
            type="number"
            min={1}
            max={20}
            value={maxTopItems}
            onChange={(e) => onMaxTopItemsChange(Math.max(1, Number(e.target.value) || 5))}
          />
        </div>
        <div className="space-y-2">
          <Label>Map Height (px)</Label>
          <Input
            type="number"
            min={200}
            max={1200}
            step={50}
            value={mapHeight}
            onChange={(e) => onMapHeightChange(Math.max(200, Number(e.target.value) || 500))}
          />
        </div>
      </div>

      <div className="space-y-3 pt-2 border-t">
        <Label className="text-base font-semibold">Visible Controls</Label>
        <div className="flex items-center justify-between">
          <Label>Region/City Filter Dropdowns</Label>
          <Switch checked={showFilters} onCheckedChange={onShowFiltersChange} />
        </div>
        <div className="flex items-center justify-between">
          <Label>Search Input</Label>
          <Switch checked={showSearch} onCheckedChange={onShowSearchChange} />
        </div>
        <div className="flex items-center justify-between">
          <Label>"Use GPS" Button</Label>
          <Switch checked={showGps} onCheckedChange={onShowGpsChange} />
        </div>
        <div className="flex items-center justify-between">
          <Label>Distance Filter Slider</Label>
          <Switch checked={showDistance} onCheckedChange={onShowDistanceChange} />
        </div>
      </div>
    </div>
  );
}
