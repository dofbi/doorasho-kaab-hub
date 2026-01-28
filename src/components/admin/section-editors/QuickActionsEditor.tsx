import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash2, GripVertical } from "lucide-react";

interface QuickAction {
  icon: string;
  title: string;
  title_so?: string;
  description?: string;
  description_so?: string;
  link: string;
  color?: string;
}

interface QuickActionsEditorProps {
  actions: QuickAction[];
  onChange: (actions: QuickAction[]) => void;
  columns: 2 | 3 | 4;
  onColumnsChange: (columns: 2 | 3 | 4) => void;
  style: 'cards' | 'minimal' | 'outlined';
  onStyleChange: (style: 'cards' | 'minimal' | 'outlined') => void;
}

const ICON_OPTIONS = [
  { value: 'FileText', label: 'Document' },
  { value: 'Vote', label: 'Vote' },
  { value: 'GraduationCap', label: 'Education' },
  { value: 'MapPin', label: 'Location' },
  { value: 'AlertTriangle', label: 'Alert' },
  { value: 'Phone', label: 'Phone' },
  { value: 'Mail', label: 'Email' },
  { value: 'Calendar', label: 'Calendar' },
  { value: 'Users', label: 'Users' },
  { value: 'BookOpen', label: 'Book' },
  { value: 'Shield', label: 'Shield' },
  { value: 'Globe', label: 'Globe' },
  { value: 'HelpCircle', label: 'Help' },
  { value: 'MessageSquare', label: 'Message' },
  { value: 'Search', label: 'Search' },
  { value: 'Settings', label: 'Settings' },
  { value: 'Home', label: 'Home' },
  { value: 'Info', label: 'Info' },
  { value: 'CheckCircle', label: 'Check' },
  { value: 'Clock', label: 'Clock' },
];

export function QuickActionsEditor({ 
  actions, 
  onChange, 
  columns, 
  onColumnsChange,
  style,
  onStyleChange,
}: QuickActionsEditorProps) {
  const addAction = () => {
    onChange([
      ...actions,
      { icon: 'FileText', title: '', link: '' }
    ]);
  };

  const updateAction = (index: number, updates: Partial<QuickAction>) => {
    const updated = [...actions];
    updated[index] = { ...updated[index], ...updates };
    onChange(updated);
  };

  const removeAction = (index: number) => {
    onChange(actions.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Columns</Label>
          <Select 
            value={columns.toString()} 
            onValueChange={(v) => onColumnsChange(parseInt(v) as 2 | 3 | 4)}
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
        <div className="space-y-2">
          <Label>Card Style</Label>
          <Select value={style} onValueChange={onStyleChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cards">Cards (Shadow)</SelectItem>
              <SelectItem value="outlined">Outlined</SelectItem>
              <SelectItem value="minimal">Minimal</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Actions ({actions.length})</Label>
          <Button type="button" variant="outline" size="sm" onClick={addAction}>
            <Plus className="h-4 w-4 mr-1" />
            Add Action
          </Button>
        </div>

        {actions.map((action, index) => (
          <Card key={index}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start gap-2">
                <GripVertical className="h-5 w-5 text-muted-foreground mt-2 cursor-grab" />
                <div className="flex-1 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Icon</Label>
                      <Select 
                        value={action.icon} 
                        onValueChange={(v) => updateAction(index, { icon: v })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ICON_OPTIONS.map((icon) => (
                            <SelectItem key={icon.value} value={icon.value}>
                              {icon.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Color (optional)</Label>
                      <Input
                        type="color"
                        value={action.color || '#3b82f6'}
                        onChange={(e) => updateAction(index, { color: e.target.value })}
                        className="h-9 w-full"
                      />
                    </div>
                  </div>

                  <Tabs defaultValue="english" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 h-8">
                      <TabsTrigger value="english" className="text-xs">English</TabsTrigger>
                      <TabsTrigger value="somali" className="text-xs">Somali</TabsTrigger>
                    </TabsList>
                    <TabsContent value="english" className="mt-2 space-y-2">
                      <Input
                        placeholder="Title"
                        value={action.title}
                        onChange={(e) => updateAction(index, { title: e.target.value })}
                      />
                      <Textarea
                        placeholder="Description (optional)"
                        value={action.description || ''}
                        onChange={(e) => updateAction(index, { description: e.target.value })}
                        rows={2}
                      />
                    </TabsContent>
                    <TabsContent value="somali" className="mt-2 space-y-2">
                      <Input
                        placeholder="Cinwaan (Somali)"
                        value={action.title_so || ''}
                        onChange={(e) => updateAction(index, { title_so: e.target.value })}
                      />
                      <Textarea
                        placeholder="Faahfaahin (optional)"
                        value={action.description_so || ''}
                        onChange={(e) => updateAction(index, { description_so: e.target.value })}
                        rows={2}
                      />
                    </TabsContent>
                  </Tabs>

                  <div className="space-y-1">
                    <Label className="text-xs">Link</Label>
                    <Input
                      placeholder="/report or https://..."
                      value={action.link}
                      onChange={(e) => updateAction(index, { link: e.target.value })}
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeAction(index)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {actions.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No actions added yet. Click "Add Action" to get started.
          </p>
        )}
      </div>
    </div>
  );
}
