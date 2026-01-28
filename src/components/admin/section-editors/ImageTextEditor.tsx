import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ImageTextEditorProps {
  imageUrl?: string;
  onImageUrlChange: (value: string) => void;
  imageAlt?: string;
  onImageAltChange: (value: string) => void;
  imageAltSo?: string;
  onImageAltSoChange: (value: string) => void;
  imagePosition?: 'left' | 'right';
  onImagePositionChange: (value: 'left' | 'right') => void;
  buttonText?: string;
  onButtonTextChange: (value: string) => void;
  buttonTextSo?: string;
  onButtonTextSoChange: (value: string) => void;
  buttonLink?: string;
  onButtonLinkChange: (value: string) => void;
}

export function ImageTextEditor({
  imageUrl,
  onImageUrlChange,
  imageAlt,
  onImageAltChange,
  imageAltSo,
  onImageAltSoChange,
  imagePosition,
  onImagePositionChange,
  buttonText,
  onButtonTextChange,
  buttonTextSo,
  onButtonTextSoChange,
  buttonLink,
  onButtonLinkChange,
}: ImageTextEditorProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Image URL</Label>
        <Input
          value={imageUrl || ""}
          onChange={(e) => onImageUrlChange(e.target.value)}
          placeholder="https://example.com/image.jpg"
        />
        {imageUrl && (
          <img src={imageUrl} alt="Preview" className="h-24 w-auto object-cover rounded mt-2" />
        )}
      </div>

      <div className="space-y-2">
        <Label>Image Position</Label>
        <Select value={imagePosition || 'left'} onValueChange={(value) => onImagePositionChange(value as 'left' | 'right')}>
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="left">Image Left, Text Right</SelectItem>
            <SelectItem value="right">Image Right, Text Left</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="english" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
          <TabsTrigger value="english">English</TabsTrigger>
          <TabsTrigger value="somali">Somali</TabsTrigger>
        </TabsList>
        
        <TabsContent value="english" className="space-y-3 mt-3">
          <div className="space-y-2">
            <Label>Image Alt Text</Label>
            <Input
              value={imageAlt || ""}
              onChange={(e) => onImageAltChange(e.target.value)}
              placeholder="Describe the image..."
            />
          </div>

          <div className="space-y-2">
            <Label>Button Text (optional)</Label>
            <Input
              value={buttonText || ""}
              onChange={(e) => onButtonTextChange(e.target.value)}
              placeholder="Learn More"
            />
          </div>
        </TabsContent>

        <TabsContent value="somali" className="space-y-3 mt-3">
          <div className="space-y-2">
            <Label>Image Alt Text (Somali)</Label>
            <Input
              value={imageAltSo || ""}
              onChange={(e) => onImageAltSoChange(e.target.value)}
              placeholder="Sharrax sawirka..."
            />
          </div>

          <div className="space-y-2">
            <Label>Button Text (Somali)</Label>
            <Input
              value={buttonTextSo || ""}
              onChange={(e) => onButtonTextSoChange(e.target.value)}
              placeholder="Akhri wax badan"
            />
          </div>
        </TabsContent>
      </Tabs>

      <div className="space-y-2">
        <Label>Button Link (optional)</Label>
        <Input
          value={buttonLink || ""}
          onChange={(e) => onButtonLinkChange(e.target.value)}
          placeholder="/page-slug"
        />
      </div>
    </div>
  );
}
