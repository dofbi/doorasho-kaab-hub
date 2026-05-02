import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";

interface RecentNewsEditorProps {
  count: number;
  onCountChange: (count: number) => void;
  category: string;
  onCategoryChange: (category: string) => void;
  layout: 'grid' | 'list' | 'featured';
  onLayoutChange: (layout: 'grid' | 'list' | 'featured') => void;
  columns: 1 | 2 | 3 | 4 | 5 | 6;
  onColumnsChange: (columns: 1 | 2 | 3 | 4 | 5 | 6) => void;
  showImages: boolean;
  onShowImagesChange: (show: boolean) => void;
  showExcerpt: boolean;
  onShowExcerptChange: (show: boolean) => void;
  showDate: boolean;
  onShowDateChange: (show: boolean) => void;
  ctaText: string;
  onCtaTextChange: (text: string) => void;
  ctaTextSo: string;
  onCtaTextSoChange: (text: string) => void;
  ctaLink: string;
  onCtaLinkChange: (link: string) => void;
}

export function RecentNewsEditor({
  count,
  onCountChange,
  category,
  onCategoryChange,
  layout,
  onLayoutChange,
  columns,
  onColumnsChange,
  showImages,
  onShowImagesChange,
  showExcerpt,
  onShowExcerptChange,
  showDate,
  onShowDateChange,
  ctaText,
  onCtaTextChange,
  ctaTextSo,
  onCtaTextSoChange,
  ctaLink,
  onCtaLinkChange,
}: RecentNewsEditorProps) {
  // Fetch categories for news
  const { data: categories = [] } = useQuery({
    queryKey: ["categories", "news"],
    queryFn: async () => {
      const { data } = await supabase
        .from("categories")
        .select("id, name, slug")
        .eq("content_type", "news")
        .order("sort_order");
      return data || [];
    },
  });

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>Number of Articles: {count}</Label>
        <Slider
          value={[count]}
          onValueChange={([value]) => onCountChange(value)}
          min={3}
          max={12}
          step={1}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Layout</Label>
          <Select value={layout} onValueChange={onLayoutChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="grid">Grid</SelectItem>
              <SelectItem value="list">List</SelectItem>
              <SelectItem value="featured">Featured (Large First)</SelectItem>
            </SelectContent>
          </Select>
        </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Layout</Label>
          <Select value={layout} onValueChange={onLayoutChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="grid">Grid</SelectItem>
              <SelectItem value="list">List</SelectItem>
              <SelectItem value="featured">Featured (Large First)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Columns</Label>
          <Select
            value={String(columns)}
            onValueChange={(v) => onColumnsChange(Number(v) as 1 | 2 | 3 | 4 | 5 | 6)}
            disabled={layout === 'list'}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1 column</SelectItem>
              <SelectItem value="2">2 columns</SelectItem>
              <SelectItem value="3">3 columns</SelectItem>
              <SelectItem value="4">4 columns</SelectItem>
              <SelectItem value="5">5 columns</SelectItem>
              <SelectItem value="6">6 columns</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 col-span-2">
          <Label>Category Filter</Label>
          <Select value={category || "all"} onValueChange={(v) => onCategoryChange(v === "all" ? "" : v)}>
            <SelectTrigger>
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.slug}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-3">
        <Label>Display Options</Label>
        <div className="flex items-center justify-between">
          <span className="text-sm">Show Featured Images</span>
          <Switch checked={showImages} onCheckedChange={onShowImagesChange} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm">Show Excerpt</span>
          <Switch checked={showExcerpt} onCheckedChange={onShowExcerptChange} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm">Show Date</span>
          <Switch checked={showDate} onCheckedChange={onShowDateChange} />
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t">
        <Label>Call to Action (Optional)</Label>
        <Tabs defaultValue="english" className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
            <TabsTrigger value="english">English</TabsTrigger>
            <TabsTrigger value="somali">Somali</TabsTrigger>
          </TabsList>
          <TabsContent value="english" className="mt-2">
            <Input
              placeholder="View All News"
              value={ctaText}
              onChange={(e) => onCtaTextChange(e.target.value)}
            />
          </TabsContent>
          <TabsContent value="somali" className="mt-2">
            <Input
              placeholder="Arag Dhammaan Wararka"
              value={ctaTextSo}
              onChange={(e) => onCtaTextSoChange(e.target.value)}
            />
          </TabsContent>
        </Tabs>
        <div className="space-y-1">
          <Label className="text-xs">CTA Link</Label>
          <Input
            placeholder="/updates"
            value={ctaLink}
            onChange={(e) => onCtaLinkChange(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
