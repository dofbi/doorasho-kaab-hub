import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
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
  layout?: 'grid' | 'list' | 'cards' | 'steps';
  onLayoutChange?: (layout: 'grid' | 'list' | 'cards' | 'steps') => void;
  columns?: number;
  onColumnsChange?: (columns: number) => void;
  iconStyle?: 'circle' | 'square' | 'outline' | 'none';
  onIconStyleChange?: (style: 'circle' | 'square' | 'outline' | 'none') => void;
  showDescription?: boolean;
  onShowDescriptionChange?: (show: boolean) => void;
  cardStyle?: 'shadow' | 'border' | 'flat';
  onCardStyleChange?: (style: 'shadow' | 'border' | 'flat') => void;
}

const ICON_OPTIONS = [
  "Star", "Zap", "Shield", "Target", "Heart", "Award", "CheckCircle", "Lightbulb",
  "Rocket", "Globe", "Users", "Clock", "Lock", "TrendingUp", "Settings", "Layers",
  "Database", "Cloud", "Code", "Smartphone", "Monitor", "Mail", "MessageCircle", "Bell"
];

export function FeaturesEditor({ 
  features, 
  onChange,
  layout,
  onLayoutChange,
  columns,
  onColumnsChange,
  iconStyle,
  onIconStyleChange,
  showDescription,
  onShowDescriptionChange,
  cardStyle,
  onCardStyleChange,
}: FeaturesEditorProps) {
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

      {/* Layout Options */}
      {(onLayoutChange || onColumnsChange || onIconStyleChange || onCardStyleChange) && (
        <Card>
          <CardContent className="p-4 space-y-4">
            <Label className="text-sm font-medium">Display Options</Label>
            <div className="grid grid-cols-2 gap-4">
              {onLayoutChange && (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Layout</Label>
                  <Select value={layout || 'grid'} onValueChange={(value) => onLayoutChange(value as 'grid' | 'list' | 'cards' | 'steps')}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="grid">Grid</SelectItem>
                      <SelectItem value="list">List</SelectItem>
                      <SelectItem value="cards">Cards</SelectItem>
                      <SelectItem value="steps">Steps</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {onColumnsChange && (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Columns</Label>
                  <Select value={String(columns || 3)} onValueChange={(value) => onColumnsChange(Number(value))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2">2 Columns</SelectItem>
                      <SelectItem value="3">3 Columns</SelectItem>
                      <SelectItem value="4">4 Columns</SelectItem>
                      <SelectItem value="6">6 Columns</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {onIconStyleChange && (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Icon Style</Label>
                  <Select value={iconStyle || 'circle'} onValueChange={(value) => onIconStyleChange(value as 'circle' | 'square' | 'outline' | 'none')}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="circle">Circle</SelectItem>
                      <SelectItem value="square">Square</SelectItem>
                      <SelectItem value="outline">Outline</SelectItem>
                      <SelectItem value="none">No Icon</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {onCardStyleChange && (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Card Style</Label>
                  <Select value={cardStyle || 'shadow'} onValueChange={(value) => onCardStyleChange(value as 'shadow' | 'border' | 'flat')}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="shadow">Shadow</SelectItem>
                      <SelectItem value="border">Border</SelectItem>
                      <SelectItem value="flat">Flat</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {onShowDescriptionChange && (
              <div className="flex items-center space-x-2 pt-2">
                <Switch
                  id="show-description"
                  checked={showDescription !== false}
                  onCheckedChange={onShowDescriptionChange}
                />
                <Label htmlFor="show-description" className="text-sm">Show descriptions</Label>
              </div>
            )}
          </CardContent>
        </Card>
      )}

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
