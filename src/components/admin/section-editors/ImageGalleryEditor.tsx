import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, GripVertical, ArrowUp, ArrowDown } from "lucide-react";
import { ImageUploadButton } from "./ImageUploadButton";
import { MultiImageDropzone } from "./MultiImageDropzone";

export interface GalleryImage {
  src: string;
  alt?: string;
  alt_so?: string;
  caption?: string;
  caption_so?: string;
}

interface Props {
  images: GalleryImage[];
  onChange: (images: GalleryImage[]) => void;
  columns: 2 | 3 | 4;
  onColumnsChange: (cols: 2 | 3 | 4) => void;
  layout: "grid" | "masonry";
  onLayoutChange: (v: "grid" | "masonry") => void;
}

export function ImageGalleryEditor({
  images,
  onChange,
  columns,
  onColumnsChange,
  layout,
  onLayoutChange,
}: Props) {
  const add = () =>
    onChange([...images, { src: "", alt: "", alt_so: "", caption: "", caption_so: "" }]);
  const update = (i: number, p: Partial<GalleryImage>) =>
    onChange(images.map((img, idx) => (idx === i ? { ...img, ...p } : img)));
  const remove = (i: number) => onChange(images.filter((_, idx) => idx !== i));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= images.length) return;
    const next = [...images];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Columns</Label>
          <Select value={String(columns)} onValueChange={(v) => onColumnsChange(Number(v) as 2 | 3 | 4)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="2">2 columns</SelectItem>
              <SelectItem value="3">3 columns</SelectItem>
              <SelectItem value="4">4 columns</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Layout</Label>
          <Select value={layout} onValueChange={(v) => onLayoutChange(v as "grid" | "masonry")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="grid">Grid (square)</SelectItem>
              <SelectItem value="masonry">Masonry (natural)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Images</Label>
        <Button type="button" variant="outline" size="sm" onClick={add}>
          <Plus className="h-4 w-4 mr-1" /> Add Empty
        </Button>
      </div>

      <MultiImageDropzone
        folder="gallery"
        onUploaded={(urls) =>
          onChange([
            ...images,
            ...urls.map((src) => ({ src, alt: "", alt_so: "", caption: "", caption_so: "" })),
          ])
        }
      />

      {images.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          No images yet. Click "Add Image" to start.
        </p>
      ) : (
        <div className="space-y-3">
          {images.map((img, i) => (
            <Card key={i}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Image {i + 1}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button type="button" variant="ghost" size="icon" onClick={() => move(i, -1)} disabled={i === 0}>
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => move(i, 1)} disabled={i === images.length - 1}>
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(i)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>

                <div className="flex gap-3">
                  {img.src && (
                    <img
                      src={img.src}
                      alt=""
                      className="h-20 w-20 rounded-lg object-cover border"
                    />
                  )}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Label>Image URL</Label>
                      <ImageUploadButton
                        folder="gallery"
                        onUploaded={(url) => update(i, { src: url })}
                      />
                    </div>
                    <Input
                      value={img.src}
                      onChange={(e) => update(i, { src: e.target.value })}
                      placeholder="https://... or upload"
                    />
                  </div>
                </div>

                <Tabs defaultValue="english">
                  <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                    <TabsTrigger value="english">English</TabsTrigger>
                    <TabsTrigger value="somali">Somali</TabsTrigger>
                  </TabsList>
                  <TabsContent value="english" className="mt-3 space-y-2">
                    <div className="space-y-2">
                      <Label>Alt text</Label>
                      <Input
                        value={img.alt || ""}
                        onChange={(e) => update(i, { alt: e.target.value })}
                        placeholder="Describe the image"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Caption</Label>
                      <Input
                        value={img.caption || ""}
                        onChange={(e) => update(i, { caption: e.target.value })}
                        placeholder="Optional caption"
                      />
                    </div>
                  </TabsContent>
                  <TabsContent value="somali" className="mt-3 space-y-2">
                    <div className="space-y-2">
                      <Label>Alt text (Somali)</Label>
                      <Input
                        value={img.alt_so || ""}
                        onChange={(e) => update(i, { alt_so: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Caption (Somali)</Label>
                      <Input
                        value={img.caption_so || ""}
                        onChange={(e) => update(i, { caption_so: e.target.value })}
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
