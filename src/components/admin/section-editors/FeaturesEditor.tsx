import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, GripVertical } from "lucide-react";

interface Feature {
  title: string;
  description: string;
  icon?: string;
}

interface FeaturesEditorProps {
  features: Feature[];
  onChange: (features: Feature[]) => void;
}

const ICON_OPTIONS = [
  "Star", "Zap", "Shield", "Target", "Heart", "Award", "CheckCircle", "Lightbulb",
  "Rocket", "Globe", "Users", "Clock", "Lock", "TrendingUp", "Settings", "Layers",
  "Database", "Cloud", "Code", "Smartphone", "Monitor", "Mail", "MessageCircle", "Bell"
];

export function FeaturesEditor({ features, onChange }: FeaturesEditorProps) {
  const addFeature = () => {
    onChange([...features, { title: "", description: "", icon: "Star" }]);
  };

  const updateFeature = (index: number, updates: Partial<Feature>) => {
    const updated = features.map((f, i) => (i === index ? { ...f, ...updates } : f));
    onChange(updated);
  };

  const removeFeature = (index: number) => {
    onChange(features.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Features</Label>
        <Button type="button" variant="outline" size="sm" onClick={addFeature}>
          <Plus className="h-4 w-4 mr-1" />
          Add Feature
        </Button>
      </div>

      {features.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          No features yet. Click "Add Feature" to get started.
        </p>
      ) : (
        <div className="space-y-3">
          {features.map((feature, index) => (
            <Card key={index}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Feature {index + 1}</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFeature(index)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2 space-y-2">
                    <Label>Title</Label>
                    <Input
                      value={feature.title}
                      onChange={(e) => updateFeature(index, { title: e.target.value })}
                      placeholder="Feature title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Icon</Label>
                    <Select
                      value={feature.icon || "Star"}
                      onValueChange={(value) => updateFeature(index, { icon: value })}
                    >
                      <SelectTrigger>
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
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={feature.description}
                    onChange={(e) => updateFeature(index, { description: e.target.value })}
                    placeholder="Feature description..."
                    rows={2}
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
