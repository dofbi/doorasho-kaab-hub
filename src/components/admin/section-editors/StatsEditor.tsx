import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, GripVertical } from "lucide-react";

interface Stat {
  value: string;
  value_so?: string;
  label: string;
  label_so?: string;
}

interface StatsEditorProps {
  stats: Stat[];
  onChange: (stats: Stat[]) => void;
}

export function StatsEditor({ stats, onChange }: StatsEditorProps) {
  const addStat = () => {
    onChange([...stats, { value: "", value_so: "", label: "", label_so: "" }]);
  };

  const updateStat = (index: number, updates: Partial<Stat>) => {
    const updated = stats.map((s, i) => (i === index ? { ...s, ...updates } : s));
    onChange(updated);
  };

  const removeStat = (index: number) => {
    onChange(stats.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Statistics</Label>
        <Button type="button" variant="outline" size="sm" onClick={addStat}>
          <Plus className="h-4 w-4 mr-1" />
          Add Stat
        </Button>
      </div>

      {stats.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          No statistics yet. Click "Add Stat" to get started.
        </p>
      ) : (
        <div className="space-y-3">
          {stats.map((stat, index) => (
            <Card key={index}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Stat {index + 1}</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeStat(index)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>

                <Tabs defaultValue="english" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                    <TabsTrigger value="english">English</TabsTrigger>
                    <TabsTrigger value="somali">Somali</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="english" className="mt-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Value</Label>
                        <Input
                          value={stat.value}
                          onChange={(e) => updateStat(index, { value: e.target.value })}
                          placeholder="100+"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Label</Label>
                        <Input
                          value={stat.label}
                          onChange={(e) => updateStat(index, { label: e.target.value })}
                          placeholder="Happy Customers"
                        />
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="somali" className="mt-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Value (Somali)</Label>
                        <Input
                          value={stat.value_so || ""}
                          onChange={(e) => updateStat(index, { value_so: e.target.value })}
                          placeholder="100+"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Label (Somali)</Label>
                        <Input
                          value={stat.label_so || ""}
                          onChange={(e) => updateStat(index, { label_so: e.target.value })}
                          placeholder="Macaamiil Faraxsan"
                        />
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
