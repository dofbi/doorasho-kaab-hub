import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface CountdownEditorProps {
  targetDate?: string;
  onTargetDateChange: (date: string) => void;
  eventName?: string;
  eventNameSo?: string;
  onEventNameChange: (name: string) => void;
  onEventNameSoChange: (name: string) => void;
  showSeconds?: boolean;
  onShowSecondsChange: (show: boolean) => void;
}

export function CountdownEditor({
  targetDate,
  onTargetDateChange,
  eventName,
  eventNameSo,
  onEventNameChange,
  onEventNameSoChange,
  showSeconds = true,
  onShowSecondsChange,
}: CountdownEditorProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Target Date & Time</Label>
        <Input
          type="datetime-local"
          value={targetDate || ""}
          onChange={(e) => onTargetDateChange(e.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          Select the date and time for the countdown.
        </p>
      </div>

      <Tabs defaultValue="english" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
          <TabsTrigger value="english">English</TabsTrigger>
          <TabsTrigger value="somali">Somali</TabsTrigger>
        </TabsList>
        
        <TabsContent value="english" className="space-y-3 mt-3">
          <div className="space-y-2">
            <Label>Event Name (optional)</Label>
            <Input
              value={eventName || ""}
              onChange={(e) => onEventNameChange(e.target.value)}
              placeholder="e.g., Election Day 2024"
            />
          </div>
        </TabsContent>

        <TabsContent value="somali" className="space-y-3 mt-3">
          <div className="space-y-2">
            <Label>Event Name (Somali)</Label>
            <Input
              value={eventNameSo || ""}
              onChange={(e) => onEventNameSoChange(e.target.value)}
              placeholder="e.g., Maalinta Doorashada 2024"
            />
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex items-center space-x-2">
        <Switch
          id="show-seconds"
          checked={showSeconds}
          onCheckedChange={onShowSecondsChange}
        />
        <Label htmlFor="show-seconds" className="text-sm">Show seconds</Label>
      </div>
    </div>
  );
}
