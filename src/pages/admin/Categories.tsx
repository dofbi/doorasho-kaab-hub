import { useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Trash2, FolderTree, Loader2 } from "lucide-react";
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory, type Category, type ContentType } from "@/hooks/useCategories";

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

interface CategoryFormData {
  name: string;
  name_so: string;
  slug: string;
  description: string;
  parent_id: string;
}

const initialFormData: CategoryFormData = {
  name: "",
  name_so: "",
  slug: "",
  description: "",
  parent_id: "",
};

function CategoryForm({
  contentType,
  category,
  categories,
  onClose,
}: {
  contentType: ContentType;
  category?: Category;
  categories: Category[];
  onClose: () => void;
}) {
  const [formData, setFormData] = useState<CategoryFormData>(
    category
      ? {
          name: category.name,
          name_so: category.name_so || "",
          slug: category.slug,
          description: category.description || "",
          parent_id: category.parent_id || "",
        }
      : initialFormData
  );

  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const data = {
      content_type: contentType,
      name: formData.name,
      name_so: formData.name_so || undefined,
      slug: formData.slug || slugify(formData.name),
      description: formData.description || undefined,
      parent_id: formData.parent_id || null,
    };

    if (category) {
      await updateMutation.mutateAsync({ id: category.id, ...data });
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
            placeholder="Category name"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="name_so">Name (Somali)</Label>
          <Input
            id="name_so"
            value={formData.name_so}
            onChange={(e) => setFormData({ ...formData, name_so: e.target.value })}
            placeholder="Magaca qaybta"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">Slug</Label>
        <Input
          id="slug"
          value={formData.slug}
          onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
          placeholder="category-slug"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="parent">Parent Category</Label>
        <Select
          value={formData.parent_id || "none"}
          onValueChange={(value) => setFormData({ ...formData, parent_id: value === "none" ? "" : value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="None (Top Level)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None (Top Level)</SelectItem>
            {categories
              .filter((c) => c.id !== category?.id)
              .map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Category description..."
          rows={3}
        />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {category ? "Update" : "Create"} Category
        </Button>
      </DialogFooter>
    </form>
  );
}

function CategoryList({ contentType }: { contentType: ContentType }) {
  const { data: categories = [], isLoading } = useCategories(contentType);
  const deleteMutation = useDeleteCategory();
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const topLevelCategories = categories.filter((c) => !c.parent_id);
  const getChildren = (parentId: string) => categories.filter((c) => c.parent_id === parentId);

  const renderCategory = (category: Category, level = 0) => (
    <div key={category.id}>
      <div
        className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-lg transition-colors"
        style={{ paddingLeft: `${level * 24 + 12}px` }}
      >
        <div className="flex items-center gap-3">
          <FolderTree className="h-4 w-4 text-muted-foreground" />
          <div>
            <p className="font-medium">{category.name}</p>
            {category.name_so && (
              <p className="text-sm text-muted-foreground">{category.name_so}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setEditingCategory(category)}>
            <Edit className="h-4 w-4" />
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon">
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Category</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{category.name}"? This action cannot be undone.
                  Child categories will become top-level categories.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteMutation.mutate(category.id)}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
      {getChildren(category.id).map((child) => renderCategory(child, level + 1))}
    </div>
  );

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
              Add Category
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create Category</DialogTitle>
              <DialogDescription>
                Add a new category for {CONTENT_TYPES.find((t) => t.value === contentType)?.label}.
              </DialogDescription>
            </DialogHeader>
            <CategoryForm
              contentType={contentType}
              categories={categories}
              onClose={() => setIsCreateOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {categories.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <FolderTree className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No categories yet</p>
          <p className="text-sm">Create your first category to get started.</p>
        </div>
      ) : (
        <Card>
          <CardContent className="p-2">
            {topLevelCategories.map((category) => renderCategory(category))}
          </CardContent>
        </Card>
      )}

      <Dialog open={!!editingCategory} onOpenChange={(open) => !open && setEditingCategory(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
            <DialogDescription>Update category details.</DialogDescription>
          </DialogHeader>
          {editingCategory && (
            <CategoryForm
              contentType={contentType}
              category={editingCategory}
              categories={categories}
              onClose={() => setEditingCategory(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function Categories() {
  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Categories</h1>
          <p className="text-muted-foreground mt-1">
            Manage categories for each content type
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Content Categories</CardTitle>
            <CardDescription>
              Categories are managed separately for each content type
            </CardDescription>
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
                  <CategoryList contentType={type.value} />
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
