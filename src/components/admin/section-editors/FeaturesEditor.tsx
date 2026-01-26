import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, GripVertical } from "lucide-react";

interface Feature {
  title: string;
  title_so?: string;
  description: string;
  description_so?: string;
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
    onChange([...features, { title: "", title_so: "", description: "", description_so: "", icon: "Star" }]);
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

                <Tabs defaultValue="english" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                    <TabsTrigger value="english">English</TabsTrigger>
                    <TabsTrigger value="somali">Somali</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="english" className="space-y-3 mt-3">
                    <div className="space-y-2">
                      <Label>Title</Label>
                      <Input
                        value={feature.title}
                        onChange={(e) => updateFeature(index, { title: e.target.value })}
                        placeholder="Feature title"
                      />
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
                  </TabsContent>

                  <TabsContent value="somali" className="space-y-3 mt-3">
                    <div className="space-y-2">
                      <Label>Title (Somali)</Label>
                      <Input
                        value={feature.title_so || ""}
                        onChange={(e) => updateFeature(index, { title_so: e.target.value })}
                        placeholder="Cinwaanka"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Description (Somali)</Label>
                      <Textarea
                        value={feature.description_so || ""}
                        onChange={(e) => updateFeature(index, { description_so: e.target.value })}
                        placeholder="Sharaxaadda..."
                        rows={2}
                      />
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="space-y-2 pt-2 border-t">
                  <Label>Icon (shared)</Label>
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
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
