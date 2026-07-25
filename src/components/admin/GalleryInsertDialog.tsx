import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GalleryImage } from "@/components/shared/GalleryGrid";

interface GalleryInsertDialogProps {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  gallery: GalleryImage[];
  onInsert: (ids: number[]) => void;
}

export function GalleryInsertDialog({ open, onOpenChange, gallery, onInsert }: GalleryInsertDialogProps) {
  const [selected, setSelected] = useState<number[]>([]);

  useEffect(() => {
    if (open) setSelected(gallery.map((_, i) => i));
  }, [open, gallery]);

  const toggle = (i: number) =>
    setSelected((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i].sort((a, b) => a - b)));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Insert gallery block</DialogTitle>
          <DialogDescription>
            Pick which gallery images should appear in this block.
          </DialogDescription>
        </DialogHeader>

        {gallery.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">
            No gallery images yet. Add some in the Gallery section above.
          </p>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {gallery.map((img, i) => {
              const active = selected.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => toggle(i)}
                  className={cn(
                    "relative aspect-square rounded-lg overflow-hidden border-2 transition-all",
                    active ? "border-primary ring-2 ring-primary/30" : "border-transparent"
                  )}
                >
                  <img src={img.src} alt={img.alt || ""} className="w-full h-full object-cover" />
                  <span className="absolute top-1 left-1 text-xs font-mono bg-background/90 px-1.5 py-0.5 rounded">
                    #{i}
                  </span>
                  {active && (
                    <div className="absolute top-1 right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                      <Check className="h-3 w-3" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              onInsert(selected);
              onOpenChange(false);
            }}
            disabled={selected.length === 0}
          >
            Insert {selected.length > 0 && `(${selected.length})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
