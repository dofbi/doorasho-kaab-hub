import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, GripVertical, AlertTriangle } from "lucide-react";

interface ChecklistItem {
  text: string;
  text_so?: string;
  description?: string;
  description_so?: string;
  is_required?: boolean;
}

interface ChecklistEditorProps {
  items: ChecklistItem[];
  onChange: (items: ChecklistItem[]) => void;
  style: 'checkbox' | 'numbered' | 'bullets';
  onStyleChange: (style: 'checkbox' | 'numbered' | 'bullets') => void;
  columns: number;
  onColumnsChange: (columns: number) => void;
  showProgress: boolean;
  onShowProgressChange: (show: boolean) => void;
  allowInteraction: boolean;
  onAllowInteractionChange: (allow: boolean) => void;
}

export function ChecklistEditor({
  items,
  onChange,
  style,
  onStyleChange,
  columns,
  onColumnsChange,
  showProgress,
  onShowProgressChange,
  allowInteraction,
  onAllowInteractionChange,
}: ChecklistEditorProps) {
  const addItem = () => {
    onChange([
      ...items,
      { text: "", is_required: false },
    ]);
  };

  const updateItem = (index: number, updates: Partial<ChecklistItem>) => {
    const updated = [...items];
    updated[index] = { ...updated[index], ...updates };
    onChange(updated);
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      {/* Layout Settings */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Style</Label>
          <Select value={style} onValueChange={onStyleChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="checkbox">Checkboxes</SelectItem>
              <SelectItem value="numbered">Numbered List</SelectItem>
              <SelectItem value="bullets">Bullet Points</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Columns</Label>
          <Select value={columns.toString()} onValueChange={(v) => onColumnsChange(Number(v))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1 Column</SelectItem>
              <SelectItem value="2">2 Columns</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Toggle Options */}
      <div className="flex flex-wrap gap-6">
        <div className="flex items-center gap-2">
          <Switch 
            checked={allowInteraction} 
            onCheckedChange={onAllowInteractionChange} 
          />
          <Label>Allow User Interaction</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch 
            checked={showProgress} 
            onCheckedChange={onShowProgressChange} 
            disabled={!allowInteraction}
          />
          <Label className={!allowInteraction ? 'text-muted-foreground' : ''}>Show Progress Bar</Label>
        </div>
      </div>

      {/* Checklist Items */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">Checklist Items</Label>
          <Button onClick={addItem} size="sm" variant="outline">
            <Plus className="h-4 w-4 mr-1" />
            Add Item
          </Button>
        </div>

        {items.map((item, index) => (
          <div key={index} className="border rounded-lg p-4 space-y-4 bg-muted/30">
            <div className="flex items-center gap-2">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium text-sm">Item {index + 1}</span>
              {item.is_required && (
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              )}
              <Button
                variant="ghost"
                size="icon"
                className="ml-auto h-8 w-8 text-destructive hover:text-destructive"
                onClick={() => removeItem(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <Tabs defaultValue="english" className="w-full">
              <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                <TabsTrigger value="english">English</TabsTrigger>
                <TabsTrigger value="somali">Somali</TabsTrigger>
              </TabsList>
              <TabsContent value="english" className="space-y-3 mt-3">
                <div className="space-y-2">
                  <Label>Text</Label>
                  <Input
                    value={item.text}
                    onChange={(e) => updateItem(index, { text: e.target.value })}
                    placeholder="e.g., Bring valid ID or passport"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description (Optional)</Label>
                  <Textarea
                    value={item.description || ""}
                    onChange={(e) => updateItem(index, { description: e.target.value })}
                    placeholder="Additional details or explanation"
                    rows={2}
                  />
                </div>
              </TabsContent>
              <TabsContent value="somali" className="space-y-3 mt-3">
                <div className="space-y-2">
                  <Label>Text (Somali)</Label>
                  <Input
                    value={item.text_so || ""}
                    onChange={(e) => updateItem(index, { text_so: e.target.value })}
                    placeholder="e.g., Keen aqoonsi sax ah ama baasaboor"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description (Somali)</Label>
                  <Textarea
                    value={item.description_so || ""}
                    onChange={(e) => updateItem(index, { description_so: e.target.value })}
                    placeholder="Faahfaahin dheeraad ah"
                    rows={2}
                  />
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex items-center gap-2">
              <Checkbox 
                checked={item.is_required || false}
                onCheckedChange={(checked) => updateItem(index, { is_required: !!checked })}
              />
              <Label className="text-sm">Mark as important/required</Label>
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No items added yet. Click "Add Item" to create checklist items.
          </p>
        )}
      </div>
    </div>
  );
}
