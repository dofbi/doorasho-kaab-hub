import { useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plus, 
  Edit, 
  Trash2, 
  LayoutGrid, 
  Loader2, 
  Search,
  Newspaper,
  BookOpen,
  Image,
  Code,
  Video,
  Megaphone,
} from "lucide-react";
import { useWidgets, useCreateWidget, useUpdateWidget, useDeleteWidget, type Widget, type WidgetType } from "@/hooks/useWidgets";
import { format } from "date-fns";
import type { Json } from "@/integrations/supabase/types";

const WIDGET_TYPES: { value: WidgetType; label: string; icon: React.ReactNode; description: string }[] = [
  { 
    value: "recent_news", 
    label: "Recent News", 
    icon: <Newspaper className="h-5 w-5" />,
    description: "Display latest news articles"
  },
  { 
    value: "featured_courses", 
    label: "Featured Courses", 
    icon: <BookOpen className="h-5 w-5" />,
    description: "Showcase featured courses"
  },
  { 
    value: "banner", 
    label: "Banner", 
    icon: <Image className="h-5 w-5" />,
    description: "Custom banner with image and text"
  },
  { 
    value: "html", 
    label: "HTML Block", 
    icon: <Code className="h-5 w-5" />,
    description: "Custom HTML content"
  },
  { 
    value: "video", 
    label: "Video Embed", 
    icon: <Video className="h-5 w-5" />,
    description: "Embed YouTube or Vimeo videos"
  },
  { 
    value: "announcements", 
    label: "Announcements", 
    icon: <Megaphone className="h-5 w-5" />,
    description: "Display important announcements"
  },
  { 
    value: "image_gallery", 
    label: "Image Gallery", 
    icon: <LayoutGrid className="h-5 w-5" />,
    description: "Grid or carousel of images"
  },
];

interface WidgetFormData {
  name: string;
  widget_type: WidgetType;
  is_active: boolean;
  // Dynamic settings based on widget type
  limit?: number;
  title?: string;
  title_so?: string;
  content?: string;
  content_so?: string;
  image_url?: string;
  video_url?: string;
  link_url?: string;
  link_text?: string;
  link_text_so?: string;
}

const initialFormData: WidgetFormData = {
  name: "",
  widget_type: "recent_news",
  is_active: true,
  limit: 5,
};

function WidgetForm({
  widget,
  onClose,
}: {
  widget?: Widget;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState<WidgetFormData>(() => {
    if (widget) {
      const settings = widget.settings as Record<string, unknown> || {};
      return {
        name: widget.name,
        widget_type: widget.widget_type as WidgetType,
        is_active: widget.is_active,
        limit: (settings.limit as number) || 5,
        title: (settings.title as string) || "",
        title_so: (settings.title_so as string) || "",
        content: (settings.content as string) || "",
        content_so: (settings.content_so as string) || "",
        image_url: (settings.image_url as string) || "",
        video_url: (settings.video_url as string) || "",
        link_url: (settings.link_url as string) || "",
        link_text: (settings.link_text as string) || "",
        link_text_so: (settings.link_text_so as string) || "",
      };
    }
    return initialFormData;
  });

  const createMutation = useCreateWidget();
  const updateMutation = useUpdateWidget();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const settings: Record<string, unknown> = {};
    
    // Add settings based on widget type
    if (["recent_news", "featured_courses", "announcements"].includes(formData.widget_type)) {
      settings.limit = formData.limit;
      settings.title = formData.title;
      settings.title_so = formData.title_so;
    }
    if (formData.widget_type === "banner") {
      settings.title = formData.title;
      settings.title_so = formData.title_so;
      settings.subtitle = formData.content;
      settings.subtitle_so = formData.content_so;
      settings.image_url = formData.image_url;
      settings.link_url = formData.link_url;
      settings.cta_text = formData.link_text;
      settings.cta_text_so = formData.link_text_so;
    }
    if (formData.widget_type === "html") {
      settings.html_content = formData.content;
      settings.html_content_so = formData.content_so;
    }
    if (formData.widget_type === "video") {
      settings.video_url = formData.video_url;
      settings.title = formData.title;
      settings.title_so = formData.title_so;
    }

    if (widget) {
      await updateMutation.mutateAsync({
        id: widget.id,
        name: formData.name,
        widget_type: formData.widget_type,
        is_active: formData.is_active,
        settings: settings as Json,
      });
    } else {
      await createMutation.mutateAsync({
        name: formData.name,
        widget_type: formData.widget_type,
        is_active: formData.is_active,
        settings: settings as Json,
      });
    }
    onClose();
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  const renderSettingsFields = () => {
    switch (formData.widget_type) {
      case "recent_news":
      case "featured_courses":
      case "announcements":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="limit">Number of Items</Label>
              <Input
                id="limit"
                type="number"
                min={1}
                max={20}
                value={formData.limit}
                onChange={(e) => setFormData({ ...formData, limit: parseInt(e.target.value) || 5 })}
              />
            </div>
            <Tabs defaultValue="english" className="w-full">
              <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                <TabsTrigger value="english">English</TabsTrigger>
                <TabsTrigger value="somali">Somali</TabsTrigger>
              </TabsList>
              <TabsContent value="english" className="mt-3">
                <div className="space-y-2">
                  <Label>Title (optional)</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Latest News"
                  />
                </div>
              </TabsContent>
              <TabsContent value="somali" className="mt-3">
                <div className="space-y-2">
                  <Label>Title (Somali)</Label>
                  <Input
                    value={formData.title_so}
                    onChange={(e) => setFormData({ ...formData, title_so: e.target.value })}
                    placeholder="Wararka ugu dambeeyay"
                  />
                </div>
              </TabsContent>
            </Tabs>
          </div>
        );
      case "banner":
        return (
          <div className="space-y-4">
            <Tabs defaultValue="english" className="w-full">
              <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                <TabsTrigger value="english">English</TabsTrigger>
                <TabsTrigger value="somali">Somali</TabsTrigger>
              </TabsList>
              <TabsContent value="english" className="space-y-3 mt-3">
                <div className="space-y-2">
                  <Label>Banner Title</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Banner headline"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Banner Text</Label>
                  <Textarea
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    placeholder="Banner description..."
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Button Text</Label>
                  <Input
                    value={formData.link_text}
                    onChange={(e) => setFormData({ ...formData, link_text: e.target.value })}
                    placeholder="Learn More"
                  />
                </div>
              </TabsContent>
              <TabsContent value="somali" className="space-y-3 mt-3">
                <div className="space-y-2">
                  <Label>Banner Title (Somali)</Label>
                  <Input
                    value={formData.title_so}
                    onChange={(e) => setFormData({ ...formData, title_so: e.target.value })}
                    placeholder="Cinwaanka"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Banner Text (Somali)</Label>
                  <Textarea
                    value={formData.content_so}
                    onChange={(e) => setFormData({ ...formData, content_so: e.target.value })}
                    placeholder="Sharaxaadda..."
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Button Text (Somali)</Label>
                  <Input
                    value={formData.link_text_so}
                    onChange={(e) => setFormData({ ...formData, link_text_so: e.target.value })}
                    placeholder="Baro Wax Badan"
                  />
                </div>
              </TabsContent>
            </Tabs>
            <div className="space-y-2 pt-2 border-t">
              <Label>Background Image URL (shared)</Label>
              <Input
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label>Button Link (shared)</Label>
              <Input
                value={formData.link_url}
                onChange={(e) => setFormData({ ...formData, link_url: e.target.value })}
                placeholder="/learn"
              />
            </div>
          </div>
        );
      case "html":
        return (
          <Tabs defaultValue="english" className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
              <TabsTrigger value="english">English</TabsTrigger>
              <TabsTrigger value="somali">Somali</TabsTrigger>
            </TabsList>
            <TabsContent value="english" className="mt-3">
              <div className="space-y-2">
                <Label>HTML Content</Label>
                <Textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="<div>Your custom HTML...</div>"
                  rows={6}
                  className="font-mono text-sm"
                />
              </div>
            </TabsContent>
            <TabsContent value="somali" className="mt-3">
              <div className="space-y-2">
                <Label>HTML Content (Somali)</Label>
                <Textarea
                  value={formData.content_so}
                  onChange={(e) => setFormData({ ...formData, content_so: e.target.value })}
                  placeholder="<div>Nuxurkaaga HTML...</div>"
                  rows={6}
                  className="font-mono text-sm"
                />
              </div>
            </TabsContent>
          </Tabs>
        );
      case "video":
        return (
          <div className="space-y-4">
            <Tabs defaultValue="english" className="w-full">
              <TabsList className="grid w-full grid-cols-2 max-w-[200px]">
                <TabsTrigger value="english">English</TabsTrigger>
                <TabsTrigger value="somali">Somali</TabsTrigger>
              </TabsList>
              <TabsContent value="english" className="mt-3">
                <div className="space-y-2">
                  <Label>Video Title</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Video title"
                  />
                </div>
              </TabsContent>
              <TabsContent value="somali" className="mt-3">
                <div className="space-y-2">
                  <Label>Video Title (Somali)</Label>
                  <Input
                    value={formData.title_so}
                    onChange={(e) => setFormData({ ...formData, title_so: e.target.value })}
                    placeholder="Cinwaanka fiidiyowga"
                  />
                </div>
              </TabsContent>
            </Tabs>
            <div className="space-y-2 pt-2 border-t">
              <Label>Video URL (shared)</Label>
              <Input
                value={formData.video_url}
                onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Widget Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="My Widget"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="widget_type">Widget Type</Label>
        <Select
          value={formData.widget_type}
          onValueChange={(value) => setFormData({ ...formData, widget_type: value as WidgetType })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {WIDGET_TYPES.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                <div className="flex items-center gap-2">
                  {type.icon}
                  <span>{type.label}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">
          {WIDGET_TYPES.find((t) => t.value === formData.widget_type)?.description}
        </p>
      </div>

      <div className="flex items-center justify-between">
        <Label htmlFor="is_active">Active</Label>
        <Switch
          id="is_active"
          checked={formData.is_active}
          onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
        />
      </div>

      <div className="border-t pt-4 space-y-4">
        <h4 className="font-medium">Widget Settings</h4>
        {renderSettingsFields()}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {widget ? "Update" : "Create"} Widget
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function Widgets() {
  const { data: widgets = [], isLoading } = useWidgets();
  const deleteMutation = useDeleteWidget();
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingWidget, setEditingWidget] = useState<Widget | null>(null);

  const filteredWidgets = widgets.filter((widget) =>
    widget.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="p-6 lg:p-8">
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Widgets</h1>
            <p className="text-muted-foreground mt-1">
              Create reusable widgets for your pages
            </p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Widget
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Create Widget</DialogTitle>
                <DialogDescription>
                  Create a new reusable widget that can be placed on any page.
                </DialogDescription>
              </DialogHeader>
              <WidgetForm onClose={() => setIsCreateOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="mb-6">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search widgets..."
              className="pl-10"
            />
          </div>
        </div>

        {filteredWidgets.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <LayoutGrid className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No widgets found</p>
            <p className="text-sm">Create your first widget to get started.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredWidgets.map((widget) => {
              const typeInfo = WIDGET_TYPES.find((t) => t.value === widget.widget_type);
              return (
                <Card key={widget.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        {typeInfo?.icon}
                        <CardTitle className="text-lg">{widget.name}</CardTitle>
                      </div>
                      <Badge variant={widget.is_active ? "default" : "secondary"}>
                        {widget.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <CardDescription>{typeInfo?.label}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Created: {format(new Date(widget.created_at), "MMM d, yyyy")}
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingWidget(widget)}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Trash2 className="mr-2 h-4 w-4 text-destructive" />
                            Delete
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Widget</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{widget.name}"? This widget will be
                              removed from all pages where it's used.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deleteMutation.mutate(widget.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <Dialog open={!!editingWidget} onOpenChange={(open) => !open && setEditingWidget(null)}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Edit Widget</DialogTitle>
              <DialogDescription>Update widget settings.</DialogDescription>
            </DialogHeader>
            {editingWidget && (
              <WidgetForm widget={editingWidget} onClose={() => setEditingWidget(null)} />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
