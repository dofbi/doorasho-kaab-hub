import { useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Tag as TagIcon, Loader2 } from "lucide-react";
import { useTags, useCreateTag, useUpdateTag, useDeleteTag, type Tag } from "@/hooks/useTags";
import type { ContentType } from "@/hooks/useCategories";

const CONTENT_TYPES: { value: ContentType; label: string }[] = [
  { value: "news", label: "News" },
  { value: "course", label: "Courses" },
  { value: "resource", label: "Resources" },
  { value: "voter_guide", label: "Voter Guide" },
];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

interface TagFormData {
  name: string;
  name_so: string;
  slug: string;
}

const initialFormData: TagFormData = {
  name: "",
  name_so: "",
  slug: "",
};

function TagForm({
  contentType,
  tag,
  onClose,
}: {
  contentType: ContentType;
  tag?: Tag;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState<TagFormData>(
    tag
      ? {
          name: tag.name,
          name_so: tag.name_so || "",
          slug: tag.slug,
        }
      : initialFormData
  );

  const createMutation = useCreateTag();
  const updateMutation = useUpdateTag();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const data = {
      content_type: contentType,
      name: formData.name,
      name_so: formData.name_so || undefined,
      slug: formData.slug || slugify(formData.name),
    };

    if (tag) {
      await updateMutation.mutateAsync({ id: tag.id, ...data });
    } else {
      await createMutation.mutateAsync(data);
    }
    onClose();
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Name (English)</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => {
              setFormData({
                ...formData,
                name: e.target.value,
                slug: formData.slug || slugify(e.target.value),
              });
            }}
            placeholder="Tag name"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="name_so">Name (Somali)</Label>
          <Input
            id="name_so"
            value={formData.name_so}
            onChange={(e) => setFormData({ ...formData, name_so: e.target.value })}
            placeholder="Magaca tag-ga"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">Slug</Label>
        <Input
          id="slug"
          value={formData.slug}
          onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
          placeholder="tag-slug"
        />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {tag ? "Update" : "Create"} Tag
        </Button>
      </DialogFooter>
    </form>
  );
}

function TagList({ contentType }: { contentType: ContentType }) {
  const { data: tags = [], isLoading } = useTags(contentType);
  const deleteMutation = useDeleteTag();
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Tag
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create Tag</DialogTitle>
              <DialogDescription>
                Add a new tag for {CONTENT_TYPES.find((t) => t.value === contentType)?.label}.
              </DialogDescription>
            </DialogHeader>
            <TagForm contentType={contentType} onClose={() => setIsCreateOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {tags.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <TagIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No tags yet</p>
          <p className="text-sm">Create your first tag to get started.</p>
        </div>
      ) : (
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <div
                  key={tag.id}
                  className="group flex items-center gap-1 bg-secondary/50 hover:bg-secondary rounded-lg px-3 py-2 transition-colors"
                >
                  <Badge variant="secondary" className="font-normal">
                    {tag.name}
                    {tag.name_so && (
                      <span className="text-muted-foreground ml-1">({tag.name_so})</span>
                    )}
                  </Badge>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => setEditingTag(tag)}
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-6 w-6">
                          <Trash2 className="h-3 w-3 text-destructive" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Tag</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{tag.name}"? This action cannot be
                            undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteMutation.mutate(tag.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={!!editingTag} onOpenChange={(open) => !open && setEditingTag(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Tag</DialogTitle>
            <DialogDescription>Update tag details.</DialogDescription>
          </DialogHeader>
          {editingTag && (
            <TagForm contentType={contentType} tag={editingTag} onClose={() => setEditingTag(null)} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function Tags() {
  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Tags</h1>
          <p className="text-muted-foreground mt-1">
            Manage tags for each content type
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Content Tags</CardTitle>
            <CardDescription>Tags are managed separately for each content type</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="news" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                {CONTENT_TYPES.map((type) => (
                  <TabsTrigger key={type.value} value={type.value}>
                    {type.label}
                  </TabsTrigger>
                ))}
              </TabsList>
              {CONTENT_TYPES.map((type) => (
                <TabsContent key={type.value} value={type.value} className="mt-6">
                  <TagList contentType={type.value} />
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
