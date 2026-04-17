import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, GripVertical, ArrowUp, ArrowDown } from "lucide-react";
import { ImageUploadButton } from "./ImageUploadButton";

export interface VideoItem {
  title: string;
  title_so?: string;
  thumbnail?: string;
  video_url: string;
  date?: string;
  duration?: string;
}

interface Props {
  videos: VideoItem[];
  onChange: (videos: VideoItem[]) => void;
}

export function FeaturedVideosEditor({ videos, onChange }: Props) {
  const add = () =>
    onChange([
      ...videos,
      { title: "", title_so: "", thumbnail: "", video_url: "", date: "", duration: "" },
    ]);
  const update = (i: number, p: Partial<VideoItem>) =>
    onChange(videos.map((v, idx) => (idx === i ? { ...v, ...p } : v)));
  const remove = (i: number) => onChange(videos.filter((_, idx) => idx !== i));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= videos.length) return;
    const next = [...videos];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Videos</Label>
        <Button type="button" variant="outline" size="sm" onClick={add}>
          <Plus className="h-4 w-4 mr-1" /> Add Video
        </Button>
      </div>

      {videos.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          No videos yet. Click "Add Video" to start.
        </p>
      ) : (
        <div className="space-y-3">
          {videos.map((v, i) => (
            <Card key={i}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Video {i + 1}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button type="button" variant="ghost" size="icon" onClick={() => move(i, -1)} disabled={i === 0}>
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => move(i, 1)} disabled={i === videos.length - 1}>
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(i)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>

                <Tabs defaultValue="english">
                  <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                    <TabsTrigger value="english">English</TabsTrigger>
                    <TabsTrigger value="somali">Somali</TabsTrigger>
                  </TabsList>
                  <TabsContent value="english" className="mt-3 space-y-2">
                    <Label>Title</Label>
                    <Input
                      value={v.title}
                      onChange={(e) => update(i, { title: e.target.value })}
                      placeholder="Video title"
                    />
                  </TabsContent>
                  <TabsContent value="somali" className="mt-3 space-y-2">
                    <Label>Title (Somali)</Label>
                    <Input
                      value={v.title_so || ""}
                      onChange={(e) => update(i, { title_so: e.target.value })}
                      placeholder="Cinwaanka fiidiyowga"
                    />
                  </TabsContent>
                </Tabs>

                <div className="space-y-2">
                  <Label>Video URL (YouTube, Vimeo, or MP4)</Label>
                  <Input
                    value={v.video_url}
                    onChange={(e) => update(i, { video_url: e.target.value })}
                    placeholder="https://youtube.com/watch?v=..."
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label>Thumbnail URL</Label>
                    <ImageUploadButton
                      folder="video-thumbnails"
                      onUploaded={(url) => update(i, { thumbnail: url })}
                    />
                  </div>
                  {v.thumbnail && (
                    <img
                      src={v.thumbnail}
                      alt=""
                      className="h-24 w-full max-w-[200px] rounded-lg object-cover border"
                    />
                  )}
                  <Input
                    value={v.thumbnail || ""}
                    onChange={(e) => update(i, { thumbnail: e.target.value })}
                    placeholder="https://... or upload"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input
                      type="date"
                      value={v.date || ""}
                      onChange={(e) => update(i, { date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Duration</Label>
                    <Input
                      value={v.duration || ""}
                      onChange={(e) => update(i, { duration: e.target.value })}
                      placeholder="5:42"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
