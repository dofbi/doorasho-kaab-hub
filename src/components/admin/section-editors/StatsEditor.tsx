import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash2, GripVertical } from "lucide-react";

interface Stat {
  value: string;
  label: string;
}

interface StatsEditorProps {
  stats: Stat[];
  onChange: (stats: Stat[]) => void;
}

export function StatsEditor({ stats, onChange }: StatsEditorProps) {
  const addStat = () => {
    onChange([...stats, { value: "", label: "" }]);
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
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat, index) => (
            <Card key={index}>
              <CardContent className="p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <GripVertical className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs font-medium">Stat {index + 1}</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => removeStat(index)}
                  >
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </Button>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Value</Label>
                  <Input
                    value={stat.value}
                    onChange={(e) => updateStat(index, { value: e.target.value })}
                    placeholder="100+"
                    className="h-8"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Label</Label>
                  <Input
                    value={stat.label}
                    onChange={(e) => updateStat(index, { label: e.target.value })}
                    placeholder="Projects"
                    className="h-8"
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
