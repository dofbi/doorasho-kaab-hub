import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface AmbassadorsArchiveEditorProps {
  limit: number;
  onLimitChange: (limit: number) => void;
  columns: 2 | 3 | 4;
  onColumnsChange: (columns: 2 | 3 | 4) => void;
  showSearch: boolean;
  onShowSearchChange: (show: boolean) => void;
  showRegionFilter: boolean;
  onShowRegionFilterChange: (show: boolean) => void;
  showViewAll: boolean;
  onShowViewAllChange: (show: boolean) => void;
  viewAllLabel: string;
  onViewAllLabelChange: (text: string) => void;
  viewAllLabelSo: string;
  onViewAllLabelSoChange: (text: string) => void;
}

export function AmbassadorsArchiveEditor({
  limit,
  onLimitChange,
  columns,
  onColumnsChange,
  showSearch,
  onShowSearchChange,
  showRegionFilter,
  onShowRegionFilterChange,
  showViewAll,
  onShowViewAllChange,
  viewAllLabel,
  onViewAllLabelChange,
  viewAllLabelSo,
  onViewAllLabelSoChange,
}: AmbassadorsArchiveEditorProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Number of Ambassadors: {limit}</Label>
        <Slider
          value={[limit]}
          onValueChange={([v]) => onLimitChange(v)}
          min={2}
          max={24}
          step={1}
        />
      </div>

      <div className="space-y-2">
        <Label>Columns</Label>
        <Select
          value={String(columns)}
          onValueChange={(v) => onColumnsChange(Number(v) as 2 | 3 | 4)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="2">2 Columns</SelectItem>
            <SelectItem value="3">3 Columns</SelectItem>
            <SelectItem value="4">4 Columns</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3 pt-2">
        <Label>Display Options</Label>
        <div className="flex items-center justify-between">
          <span className="text-sm">Show Search Bar</span>
          <Switch checked={showSearch} onCheckedChange={onShowSearchChange} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm">Show Region Filter</span>
          <Switch checked={showRegionFilter} onCheckedChange={onShowRegionFilterChange} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm">Show "View All" Button</span>
          <Switch checked={showViewAll} onCheckedChange={onShowViewAllChange} />
        </div>
      </div>

      {showViewAll && (
        <div className="space-y-3 pt-4 border-t">
          <Label>"View All" Button Label</Label>
          <Tabs defaultValue="english" className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
              <TabsTrigger value="english">English</TabsTrigger>
              <TabsTrigger value="somali">Somali</TabsTrigger>
            </TabsList>
            <TabsContent value="english" className="mt-2">
              <Input
                placeholder="View all ambassadors"
                value={viewAllLabel}
                onChange={(e) => onViewAllLabelChange(e.target.value)}
              />
            </TabsContent>
            <TabsContent value="somali" className="mt-2">
              <Input
                placeholder="Eeg dhammaan safiirrada"
                value={viewAllLabelSo}
                onChange={(e) => onViewAllLabelSoChange(e.target.value)}
              />
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  );
}
