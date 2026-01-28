import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";

interface IncidentChartEditorProps {
  chartType: 'status' | 'type' | 'region' | 'priority' | 'trend';
  onChartTypeChange: (type: 'status' | 'type' | 'region' | 'priority' | 'trend') => void;
  days: number;
  onDaysChange: (days: number) => void;
  height: number;
  onHeightChange: (height: number) => void;
  showLegend: boolean;
  onShowLegendChange: (show: boolean) => void;
}

export function IncidentChartEditor({
  chartType,
  onChartTypeChange,
  days,
  onDaysChange,
  height,
  onHeightChange,
  showLegend,
  onShowLegendChange,
}: IncidentChartEditorProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Chart Type</Label>
        <Select value={chartType} onValueChange={onChartTypeChange}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="status">Status Distribution (Pie)</SelectItem>
            <SelectItem value="type">Incidents by Type (Bar)</SelectItem>
            <SelectItem value="region">Incidents by Region (Bar)</SelectItem>
            <SelectItem value="priority">Priority Distribution (Donut)</SelectItem>
            <SelectItem value="trend">Trend Over Time (Line)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {chartType === 'trend' && (
        <div className="space-y-2">
          <Label>Time Period: {days} Days</Label>
          <Slider
            value={[days]}
            onValueChange={([value]) => onDaysChange(value)}
            min={7}
            max={90}
            step={1}
          />
        </div>
      )}

      <div className="space-y-2">
        <Label>Chart Height: {height}px</Label>
        <Slider
          value={[height]}
          onValueChange={([value]) => onHeightChange(value)}
          min={200}
          max={500}
          step={50}
        />
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm">Show Legend</span>
        <Switch checked={showLegend} onCheckedChange={onShowLegendChange} />
      </div>

      <div className="p-3 bg-muted rounded-md">
        <p className="text-xs text-muted-foreground">
          <strong>Note:</strong> Charts display aggregate incident data only. 
          No personal information or sensitive details are exposed.
        </p>
      </div>
    </div>
  );
}
