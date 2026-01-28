import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, GripVertical } from "lucide-react";

interface CardItem {
  title: string;
  title_so?: string;
  description: string;
  description_so?: string;
  image?: string;
  link?: string;
  link_text?: string;
  link_text_so?: string;
}

interface CardGridEditorProps {
  cards: CardItem[];
  onChange: (cards: CardItem[]) => void;
  columns?: number;
  onColumnsChange?: (columns: number) => void;
  cardStyle?: 'shadow' | 'border' | 'flat';
  onCardStyleChange?: (style: 'shadow' | 'border' | 'flat') => void;
}

export function CardGridEditor({ 
  cards, 
  onChange, 
  columns, 
  onColumnsChange,
  cardStyle,
  onCardStyleChange
}: CardGridEditorProps) {
  const addCard = () => {
    onChange([...cards, { 
      title: "", 
      title_so: "", 
      description: "", 
      description_so: "", 
      image: "", 
      link: "",
      link_text: "",
      link_text_so: ""
    }]);
  };

  const updateCard = (index: number, updates: Partial<CardItem>) => {
    const updated = cards.map((card, i) => (i === index ? { ...card, ...updates } : card));
    onChange(updated);
  };

  const removeCard = (index: number) => {
    onChange(cards.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Cards</Label>
        <Button type="button" variant="outline" size="sm" onClick={addCard}>
          <Plus className="h-4 w-4 mr-1" />
          Add Card
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {onColumnsChange && (
          <div className="space-y-2">
            <Label>Columns</Label>
            <Select value={String(columns || 3)} onValueChange={(value) => onColumnsChange(Number(value))}>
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
        )}

        {onCardStyleChange && (
          <div className="space-y-2">
            <Label>Card Style</Label>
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

      {cards.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          No cards yet. Click "Add Card" to get started.
        </p>
      ) : (
        <div className="space-y-3">
          {cards.map((card, index) => (
            <Card key={index}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Card {index + 1}</span>
                    {card.image && (
                      <img src={card.image} alt="Preview" className="h-8 w-8 object-cover rounded ml-2" />
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeCard(index)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label>Image URL</Label>
                  <Input
                    value={card.image || ""}
                    onChange={(e) => updateCard(index, { image: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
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
                        value={card.title}
                        onChange={(e) => updateCard(index, { title: e.target.value })}
                        placeholder="Card title"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={card.description}
                        onChange={(e) => updateCard(index, { description: e.target.value })}
                        placeholder="Card description..."
                        rows={2}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Link Text (optional)</Label>
                      <Input
                        value={card.link_text || ""}
                        onChange={(e) => updateCard(index, { link_text: e.target.value })}
                        placeholder="Learn More"
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="somali" className="space-y-3 mt-3">
                    <div className="space-y-2">
                      <Label>Title (Somali)</Label>
                      <Input
                        value={card.title_so || ""}
                        onChange={(e) => updateCard(index, { title_so: e.target.value })}
                        placeholder="Cinwaanka kaadhka"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Description (Somali)</Label>
                      <Textarea
                        value={card.description_so || ""}
                        onChange={(e) => updateCard(index, { description_so: e.target.value })}
                        placeholder="Sharaxaadda kaadhka..."
                        rows={2}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Link Text (Somali)</Label>
                      <Input
                        value={card.link_text_so || ""}
                        onChange={(e) => updateCard(index, { link_text_so: e.target.value })}
                        placeholder="Akhri wax badan"
                      />
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="space-y-2 pt-2 border-t">
                  <Label>Link URL (optional)</Label>
                  <Input
                    value={card.link || ""}
                    onChange={(e) => updateCard(index, { link: e.target.value })}
                    placeholder="/page-slug"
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
