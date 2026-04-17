import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FeaturedVideosEditor, type VideoItem } from "./FeaturedVideosEditor";

interface Props {
  videos: VideoItem[];
  onChange: (videos: VideoItem[]) => void;
  columns: 2 | 3 | 4;
  onColumnsChange: (cols: 2 | 3 | 4) => void;
}

export function VideoGridEditor({ videos, onChange, columns, onColumnsChange }: Props) {
  return (
    <div className="space-y-4">
      <div className="space-y-2 max-w-xs">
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
      <FeaturedVideosEditor videos={videos} onChange={onChange} />
    </div>
  );
}
