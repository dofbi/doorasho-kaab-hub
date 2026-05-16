import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, Loader2, ImagePlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Props {
  onUploaded: (urls: string[]) => void;
  folder?: string;
}

export function MultiImageDropzone({ onUploaded, folder = "gallery" }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const uploadFiles = async (files: File[]) => {
    const images = files.filter((f) => f.type.startsWith("image/"));
    if (images.length === 0) {
      toast.error("Please select image files");
      return;
    }
    const oversized = images.filter((f) => f.size > 10 * 1024 * 1024);
    if (oversized.length > 0) {
      toast.error(`${oversized.length} file(s) exceed 10MB and were skipped`);
    }
    const valid = images.filter((f) => f.size <= 10 * 1024 * 1024);
    if (valid.length === 0) return;

    setUploading(true);
    setProgress({ done: 0, total: valid.length });
    const urls: string[] = [];
    let failed = 0;

    for (const file of valid) {
      try {
        const ext = file.name.split(".").pop();
        const path = folder.startsWith("images/") ? `${folder}/${crypto.randomUUID()}.${ext}` : `images/${folder}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage
          .from("content-files")
          .upload(path, file, { cacheControl: '31536000' });
        if (error) throw error;
        const { data } = supabase.storage.from("content-files").getPublicUrl(path);
        urls.push(data.publicUrl);
      } catch {
        failed++;
      } finally {
        setProgress((p) => ({ ...p, done: p.done + 1 }));
      }
    }

    setUploading(false);
    setProgress({ done: 0, total: 0 });
    if (urls.length > 0) {
      onUploaded(urls);
      toast.success(`Uploaded ${urls.length} image${urls.length > 1 ? "s" : ""}`);
    }
    if (failed > 0) toast.error(`${failed} upload(s) failed`);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length) uploadFiles(files);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length) uploadFiles(files);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => !uploading && inputRef.current?.click()}
      className={cn(
        "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors",
        isDragging
          ? "border-primary bg-primary/5"
          : "border-border hover:border-primary/50 hover:bg-muted/30",
        uploading && "pointer-events-none opacity-70"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleInput}
      />
      <div className="flex flex-col items-center gap-2">
        {uploading ? (
          <>
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
            <p className="text-sm font-medium">
              Uploading {progress.done} / {progress.total}...
            </p>
          </>
        ) : (
          <>
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <ImagePlus className="h-6 w-6 text-primary" />
            </div>
            <p className="text-sm font-medium">
              Drop images here or click to browse
            </p>
            <p className="text-xs text-muted-foreground">
              Multiple files supported · Max 10MB each
            </p>
            <Button type="button" variant="outline" size="sm" className="mt-1">
              <Upload className="h-4 w-4 mr-1" /> Select Images
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
