import { useRef, useState } from "react";
import { Upload, X, Loader2, ArrowUp, ArrowDown, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { GalleryImage } from "@/components/shared/GalleryGrid";

interface GalleryManagerProps {
  value: GalleryImage[];
  onChange: (v: GalleryImage[]) => void;
}

export function GalleryManager({ value, onChange }: GalleryManagerProps) {
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploaded: GalleryImage[] = [];
      for (const file of Array.from(files)) {
        const ext = file.name.split(".").pop();
        const path = `images/gallery/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage
          .from("content-files")
          .upload(path, file, { cacheControl: "31536000" });
        if (error) throw error;
        const { data } = supabase.storage.from("content-files").getPublicUrl(path);
        uploaded.push({ src: data.publicUrl, alt: "" });
      }
      onChange([...(value || []), ...uploaded]);
      toast({ title: "Uploaded", description: `${uploaded.length} image(s) added.` });
    } catch (e) {
      toast({ title: "Upload failed", description: "Could not upload images.", variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const move = (idx: number, dir: -1 | 1) => {
    const next = [...value];
    const j = idx + dir;
    if (j < 0 || j >= next.length) return;
    [next[idx], next[j]] = [next[j], next[idx]];
    onChange(next);
  };

  const remove = (idx: number) => onChange(value.filter((_, i) => i !== idx));

  const updateAlt = (idx: number, alt: string) => {
    const next = [...value];
    next[idx] = { ...next[idx], alt };
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <label className="inline-flex items-center gap-2 px-3 py-2 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors text-sm">
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus className="h-4 w-4" />
          )}
          {uploading ? "Uploading..." : "Add images"}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
            disabled={uploading}
          />
        </label>
        <p className="text-xs text-muted-foreground">
          Index numbers (0, 1, 2…) below are used when inserting gallery blocks.
        </p>
      </div>

      {value && value.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {value.map((img, i) => (
            <div key={i} className="border border-border rounded-lg overflow-hidden bg-card">
              <div className="relative aspect-square bg-muted">
                <img src={img.src} alt={img.alt || ""} className="w-full h-full object-cover" />
                <span className="absolute top-1 left-1 text-xs font-mono bg-background/90 px-1.5 py-0.5 rounded">
                  #{i}
                </span>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-1 right-1 h-6 w-6"
                  onClick={() => remove(i)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
              <div className="p-2 space-y-2">
                <Input
                  value={img.alt || ""}
                  onChange={(e) => updateAlt(i, e.target.value)}
                  placeholder="Alt text"
                  className="h-7 text-xs"
                />
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                  >
                    <ArrowUp className="h-3 w-3" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => move(i, 1)}
                    disabled={i === value.length - 1}
                  >
                    <ArrowDown className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-sm text-muted-foreground text-center py-6 border border-dashed border-border rounded-lg">
          <Upload className="h-6 w-6 mx-auto mb-1 opacity-50" />
          No gallery images yet.
        </div>
      )}
    </div>
  );
}
