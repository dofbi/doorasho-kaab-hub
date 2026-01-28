import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, GripVertical } from "lucide-react";

interface Logo {
  url: string;
  alt: string;
  alt_so?: string;
  link?: string;
}

interface LogoCarouselEditorProps {
  logos: Logo[];
  onChange: (logos: Logo[]) => void;
  grayscale?: boolean;
  onGrayscaleChange?: (value: boolean) => void;
}

export function LogoCarouselEditor({ logos, onChange, grayscale, onGrayscaleChange }: LogoCarouselEditorProps) {
  const addLogo = () => {
    onChange([...logos, { url: "", alt: "", alt_so: "", link: "" }]);
  };

  const updateLogo = (index: number, updates: Partial<Logo>) => {
    const updated = logos.map((logo, i) => (i === index ? { ...logo, ...updates } : logo));
    onChange(updated);
  };

  const removeLogo = (index: number) => {
    onChange(logos.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Partner/Sponsor Logos</Label>
        <Button type="button" variant="outline" size="sm" onClick={addLogo}>
          <Plus className="h-4 w-4 mr-1" />
          Add Logo
        </Button>
      </div>

      {onGrayscaleChange && (
        <div className="flex items-center space-x-2">
          <Switch
            id="grayscale"
            checked={grayscale}
            onCheckedChange={onGrayscaleChange}
          />
          <Label htmlFor="grayscale" className="text-sm">Display logos in grayscale (color on hover)</Label>
        </div>
      )}

      {logos.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          No logos yet. Click "Add Logo" to get started.
        </p>
      ) : (
        <div className="space-y-3">
          {logos.map((logo, index) => (
            <Card key={index}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Logo {index + 1}</span>
                    {logo.url && (
                      <img src={logo.url} alt="Preview" className="h-6 w-auto object-contain ml-2" />
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeLogo(index)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label>Image URL</Label>
                  <Input
                    value={logo.url}
                    onChange={(e) => updateLogo(index, { url: e.target.value })}
                    placeholder="https://example.com/logo.png"
                  />
                </div>

                <Tabs defaultValue="english" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                    <TabsTrigger value="english">English</TabsTrigger>
                    <TabsTrigger value="somali">Somali</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="english" className="space-y-3 mt-3">
                    <div className="space-y-2">
                      <Label>Alt Text</Label>
                      <Input
                        value={logo.alt}
                        onChange={(e) => updateLogo(index, { alt: e.target.value })}
                        placeholder="Company name"
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="somali" className="space-y-3 mt-3">
                    <div className="space-y-2">
                      <Label>Alt Text (Somali)</Label>
                      <Input
                        value={logo.alt_so || ""}
                        onChange={(e) => updateLogo(index, { alt_so: e.target.value })}
                        placeholder="Magaca shirkadda"
                      />
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="space-y-2">
                  <Label>Link URL (optional)</Label>
                  <Input
                    value={logo.link || ""}
                    onChange={(e) => updateLogo(index, { link: e.target.value })}
                    placeholder="https://example.com"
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
