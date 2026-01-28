import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, GripVertical } from "lucide-react";

interface AccordionItem {
  question: string;
  question_so?: string;
  answer: string;
  answer_so?: string;
}

interface AccordionEditorProps {
  items: AccordionItem[];
  onChange: (items: AccordionItem[]) => void;
  allowMultiple?: boolean;
  onAllowMultipleChange?: (value: boolean) => void;
}

export function AccordionEditor({ items, onChange, allowMultiple, onAllowMultipleChange }: AccordionEditorProps) {
  const addItem = () => {
    onChange([...items, { question: "", question_so: "", answer: "", answer_so: "" }]);
  };

  const updateItem = (index: number, updates: Partial<AccordionItem>) => {
    const updated = items.map((item, i) => (i === index ? { ...item, ...updates } : item));
    onChange(updated);
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">FAQ Items</Label>
        <Button type="button" variant="outline" size="sm" onClick={addItem}>
          <Plus className="h-4 w-4 mr-1" />
          Add Item
        </Button>
      </div>

      {onAllowMultipleChange && (
        <div className="flex items-center space-x-2">
          <Switch
            id="allow-multiple"
            checked={allowMultiple}
            onCheckedChange={onAllowMultipleChange}
          />
          <Label htmlFor="allow-multiple" className="text-sm">Allow multiple items to be open at once</Label>
        </div>
      )}

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          No FAQ items yet. Click "Add Item" to get started.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => (
            <Card key={index}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Item {index + 1}</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeItem(index)}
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
                      <Label>Question</Label>
                      <Input
                        value={item.question}
                        onChange={(e) => updateItem(index, { question: e.target.value })}
                        placeholder="Enter question..."
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Answer</Label>
                      <Textarea
                        value={item.answer}
                        onChange={(e) => updateItem(index, { answer: e.target.value })}
                        placeholder="Enter answer..."
                        rows={3}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="somali" className="space-y-3 mt-3">
                    <div className="space-y-2">
                      <Label>Question (Somali)</Label>
                      <Input
                        value={item.question_so || ""}
                        onChange={(e) => updateItem(index, { question_so: e.target.value })}
                        placeholder="Su'aasha geli..."
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Answer (Somali)</Label>
                      <Textarea
                        value={item.answer_so || ""}
                        onChange={(e) => updateItem(index, { answer_so: e.target.value })}
                        placeholder="Jawaabta geli..."
                        rows={3}
                      />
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
