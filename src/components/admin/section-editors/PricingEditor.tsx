import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, GripVertical, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

interface PricingTier {
  name: string;
  name_so?: string;
  price: string;
  price_so?: string;
  description: string;
  description_so?: string;
  features: string[];
  features_so?: string[];
  button_text: string;
  button_text_so?: string;
  button_link: string;
  is_featured?: boolean;
}

interface PricingEditorProps {
  tiers: PricingTier[];
  onChange: (tiers: PricingTier[]) => void;
}

export function PricingEditor({ tiers, onChange }: PricingEditorProps) {
  const [newFeature, setNewFeature] = useState<{ [key: number]: string }>({});
  const [newFeatureSo, setNewFeatureSo] = useState<{ [key: number]: string }>({});

  const addTier = () => {
    onChange([...tiers, { 
      name: "", 
      name_so: "", 
      price: "", 
      price_so: "", 
      description: "", 
      description_so: "",
      features: [],
      features_so: [],
      button_text: "Get Started",
      button_text_so: "Bilow",
      button_link: "#",
      is_featured: false
    }]);
  };

  const updateTier = (index: number, updates: Partial<PricingTier>) => {
    const updated = tiers.map((tier, i) => (i === index ? { ...tier, ...updates } : tier));
    onChange(updated);
  };

  const removeTier = (index: number) => {
    onChange(tiers.filter((_, i) => i !== index));
  };

  const addFeature = (tierIndex: number, isSomali: boolean = false) => {
    const feature = isSomali ? newFeatureSo[tierIndex] : newFeature[tierIndex];
    if (!feature?.trim()) return;

    const tier = tiers[tierIndex];
    if (isSomali) {
      updateTier(tierIndex, { features_so: [...(tier.features_so || []), feature.trim()] });
      setNewFeatureSo({ ...newFeatureSo, [tierIndex]: "" });
    } else {
      updateTier(tierIndex, { features: [...tier.features, feature.trim()] });
      setNewFeature({ ...newFeature, [tierIndex]: "" });
    }
  };

  const removeFeature = (tierIndex: number, featureIndex: number, isSomali: boolean = false) => {
    const tier = tiers[tierIndex];
    if (isSomali) {
      updateTier(tierIndex, { features_so: tier.features_so?.filter((_, i) => i !== featureIndex) });
    } else {
      updateTier(tierIndex, { features: tier.features.filter((_, i) => i !== featureIndex) });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Pricing Tiers</Label>
        <Button type="button" variant="outline" size="sm" onClick={addTier}>
          <Plus className="h-4 w-4 mr-1" />
          Add Tier
        </Button>
      </div>

      {tiers.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          No pricing tiers yet. Click "Add Tier" to get started.
        </p>
      ) : (
        <div className="space-y-3">
          {tiers.map((tier, index) => (
            <Card key={index}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Tier {index + 1}</span>
                    {tier.is_featured && <Badge variant="secondary">Featured</Badge>}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id={`featured-${index}`}
                        checked={tier.is_featured}
                        onCheckedChange={(checked) => updateTier(index, { is_featured: checked })}
                      />
                      <Label htmlFor={`featured-${index}`} className="text-xs">Featured</Label>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeTier(index)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>

                <Tabs defaultValue="english" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                    <TabsTrigger value="english">English</TabsTrigger>
                    <TabsTrigger value="somali">Somali</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="english" className="space-y-3 mt-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Name</Label>
                        <Input
                          value={tier.name}
                          onChange={(e) => updateTier(index, { name: e.target.value })}
                          placeholder="e.g., Basic"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Price</Label>
                        <Input
                          value={tier.price}
                          onChange={(e) => updateTier(index, { price: e.target.value })}
                          placeholder="e.g., $9/month"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea
                        value={tier.description}
                        onChange={(e) => updateTier(index, { description: e.target.value })}
                        placeholder="Brief description..."
                        rows={2}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Features</Label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {tier.features.map((feature, fIndex) => (
                          <Badge key={fIndex} variant="secondary" className="flex items-center gap-1">
                            {feature}
                            <button
                              type="button"
                              onClick={() => removeFeature(index, fIndex)}
                              className="ml-1 hover:text-destructive"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          value={newFeature[index] || ""}
                          onChange={(e) => setNewFeature({ ...newFeature, [index]: e.target.value })}
                          placeholder="Add a feature..."
                          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addFeature(index))}
                        />
                        <Button type="button" variant="outline" size="sm" onClick={() => addFeature(index)}>
                          Add
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Button Text</Label>
                        <Input
                          value={tier.button_text}
                          onChange={(e) => updateTier(index, { button_text: e.target.value })}
                          placeholder="Get Started"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Button Link</Label>
                        <Input
                          value={tier.button_link}
                          onChange={(e) => updateTier(index, { button_link: e.target.value })}
                          placeholder="/signup"
                        />
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="somali" className="space-y-3 mt-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Name (Somali)</Label>
                        <Input
                          value={tier.name_so || ""}
                          onChange={(e) => updateTier(index, { name_so: e.target.value })}
                          placeholder="e.g., Aasaasi"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Price (Somali)</Label>
                        <Input
                          value={tier.price_so || ""}
                          onChange={(e) => updateTier(index, { price_so: e.target.value })}
                          placeholder="e.g., $9/bishii"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Description (Somali)</Label>
                      <Textarea
                        value={tier.description_so || ""}
                        onChange={(e) => updateTier(index, { description_so: e.target.value })}
                        placeholder="Sharaxaad kooban..."
                        rows={2}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Features (Somali)</Label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {(tier.features_so || []).map((feature, fIndex) => (
                          <Badge key={fIndex} variant="secondary" className="flex items-center gap-1">
                            {feature}
                            <button
                              type="button"
                              onClick={() => removeFeature(index, fIndex, true)}
                              className="ml-1 hover:text-destructive"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          value={newFeatureSo[index] || ""}
                          onChange={(e) => setNewFeatureSo({ ...newFeatureSo, [index]: e.target.value })}
                          placeholder="Ku dar sifo..."
                          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addFeature(index, true))}
                        />
                        <Button type="button" variant="outline" size="sm" onClick={() => addFeature(index, true)}>
                          Add
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Button Text (Somali)</Label>
                      <Input
                        value={tier.button_text_so || ""}
                        onChange={(e) => updateTier(index, { button_text_so: e.target.value })}
                        placeholder="Bilow"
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
