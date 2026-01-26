import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Plus, 
  FileText, 
  Loader2, 
  Search,
  ExternalLink,
  Eye,
  EyeOff,
  MoreVertical,
  Settings,
  Copy,
  Trash2,
  PenLine,
  Layout,
  Home,
  Info,
  Phone,
  Users,
  FileQuestion,
  Sparkles,
} from "lucide-react";
import { usePages, useCreatePage, useDeletePage, useUpdatePage, useDuplicatePage, useCreatePageSection, type Page, type PageInsert, type PageSectionInsert } from "@/hooks/usePages";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

interface PageFormData {
  title: string;
  title_so: string;
  slug: string;
  description: string;
  description_so: string;
  meta_title: string;
  meta_description: string;
}

const initialFormData: PageFormData = {
  title: "",
  title_so: "",
  slug: "",
  description: "",
  description_so: "",
  meta_title: "",
  meta_description: "",
};

interface PageTemplate {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  sections: Omit<PageSectionInsert, "page_id">[];
}

const PAGE_TEMPLATES: PageTemplate[] = [
  {
    id: "blank",
    name: "Blank Page",
    description: "Start with an empty page",
    icon: <FileText className="h-6 w-6" />,
    sections: [],
  },
  {
    id: "landing",
    name: "Landing Page",
    description: "Hero, features, CTA sections",
    icon: <Layout className="h-6 w-6" />,
    sections: [
      { section_type: "hero", title: "Welcome", content: "Add your headline here", sort_order: 0, is_visible: true, settings: {} },
      { section_type: "features", title: "Features", content: "Discover what makes us different", sort_order: 1, is_visible: true, settings: { features: [{ title: "Feature 1", description: "Description here", icon: "Zap" }, { title: "Feature 2", description: "Description here", icon: "Shield" }, { title: "Feature 3", description: "Description here", icon: "Target" }] } },
      { section_type: "testimonials", title: "What People Say", content: "", sort_order: 2, is_visible: true, settings: { testimonials: [{ quote: "Amazing service!", author: "John Doe", role: "CEO, Company" }] } },
      { section_type: "cta", title: "Get Started", content: "Call to action", sort_order: 3, is_visible: true, settings: {} },
    ],
  },
  {
    id: "about",
    name: "About Us",
    description: "Team, mission, and story sections",
    icon: <Info className="h-6 w-6" />,
    sections: [
      { section_type: "hero", title: "About Us", content: "Our story begins here", sort_order: 0, is_visible: true, settings: {} },
      { section_type: "content", title: "Our Mission", content: "What we stand for", sort_order: 1, is_visible: true, settings: {} },
      { section_type: "team", title: "Our Team", content: "Meet the people behind our work", sort_order: 2, is_visible: true, settings: { members: [{ name: "Team Member", role: "Position", image: "", bio: "Brief bio here" }] } },
      { section_type: "stats", title: "Our Impact", content: "", sort_order: 3, is_visible: true, settings: { stats: [{ value: "100+", label: "Projects" }, { value: "50+", label: "Clients" }, { value: "10+", label: "Years" }] } },
    ],
  },
  {
    id: "contact",
    name: "Contact Page",
    description: "Contact form and information",
    icon: <Phone className="h-6 w-6" />,
    sections: [
      { section_type: "hero", title: "Contact Us", content: "Get in touch with us", sort_order: 0, is_visible: true, settings: {} },
      { section_type: "content", title: "Contact Information", content: "Email, phone, and address", sort_order: 1, is_visible: true, settings: {} },
    ],
  },
  {
    id: "faq",
    name: "FAQ Page",
    description: "Frequently asked questions",
    icon: <FileQuestion className="h-6 w-6" />,
    sections: [
      { section_type: "hero", title: "Frequently Asked Questions", content: "Find answers to common questions", sort_order: 0, is_visible: true, settings: {} },
      { section_type: "content", title: "General Questions", content: "Common inquiries answered", sort_order: 1, is_visible: true, settings: {} },
    ],
  },
  {
    id: "services",
    name: "Services Page",
    description: "Showcase your services",
    icon: <Sparkles className="h-6 w-6" />,
    sections: [
      { section_type: "hero", title: "Our Services", content: "What we offer", sort_order: 0, is_visible: true, settings: {} },
      { section_type: "features", title: "What We Offer", content: "", sort_order: 1, is_visible: true, settings: { features: [{ title: "Service 1", description: "Description of first service", icon: "Star" }, { title: "Service 2", description: "Description of second service", icon: "Award" }, { title: "Service 3", description: "Description of third service", icon: "Heart" }] } },
      { section_type: "testimonials", title: "Client Testimonials", content: "", sort_order: 2, is_visible: true, settings: { testimonials: [{ quote: "Great experience working with them!", author: "Jane Smith", role: "Manager" }] } },
      { section_type: "cta", title: "Get Started", content: "Ready to work together?", sort_order: 3, is_visible: true, settings: {} },
    ],
  },
  {
    id: "portfolio",
    name: "Portfolio",
    description: "Showcase your work with gallery",
    icon: <Users className="h-6 w-6" />,
    sections: [
      { section_type: "hero", title: "Our Work", content: "Explore our portfolio", sort_order: 0, is_visible: true, settings: {} },
      { section_type: "gallery", title: "Recent Projects", sort_order: 1, is_visible: true, settings: { images: "" } },
      { section_type: "testimonials", title: "Client Feedback", content: "", sort_order: 2, is_visible: true, settings: { testimonials: [{ quote: "Exceeded our expectations!", author: "Client Name", role: "Company" }] } },
      { section_type: "cta", title: "Start Your Project", content: "Let's create something amazing together", sort_order: 3, is_visible: true, settings: {} },
    ],
  },
];

function CreatePageDialog({ 
  open, 
  onOpenChange 
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const [step, setStep] = useState<"template" | "details">("template");
  const [selectedTemplate, setSelectedTemplate] = useState<PageTemplate | null>(null);
  const [formData, setFormData] = useState<PageFormData>(initialFormData);
  const createMutation = useCreatePage();
  const createSectionMutation = useCreatePageSection();
  const [isCreating, setIsCreating] = useState(false);

  const handleTemplateSelect = (template: PageTemplate) => {
    setSelectedTemplate(template);
    setStep("details");
  };

  const handleBack = () => {
    setStep("template");
  };

  const handleClose = () => {
    setFormData(initialFormData);
    setSelectedTemplate(null);
    setStep("template");
    onOpenChange(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTemplate) return;

    setIsCreating(true);
    try {
      const data: PageInsert = {
        title: formData.title,
        title_so: formData.title_so || undefined,
        slug: formData.slug || slugify(formData.title),
        description: formData.description || undefined,
        description_so: formData.description_so || undefined,
        meta_title: formData.meta_title || undefined,
        meta_description: formData.meta_description || undefined,
      };

      const result = await createMutation.mutateAsync(data);

      // Create sections from template
      if (selectedTemplate.sections.length > 0) {
        for (const section of selectedTemplate.sections) {
          await createSectionMutation.mutateAsync({
            ...section,
            page_id: result.id,
          });
        }
      }

      handleClose();
      navigate(`/admin/pages/${result.id}`);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        {step === "template" ? (
          <>
            <DialogHeader>
              <DialogTitle>Choose a Template</DialogTitle>
              <DialogDescription>
                Select a template to start with, or create a blank page.
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 py-4">
              {PAGE_TEMPLATES.map((template) => (
                <button
                  key={template.id}
                  onClick={() => handleTemplateSelect(template)}
                  className={cn(
                    "flex flex-col items-center gap-2 p-4 rounded-lg border-2 border-border bg-card text-card-foreground hover:border-primary hover:bg-accent transition-colors text-center"
                  )}
                >
                  <div className="p-3 rounded-full bg-muted">
                    {template.icon}
                  </div>
                  <span className="font-medium text-sm">{template.name}</span>
                  <span className="text-xs text-muted-foreground line-clamp-2">
                    {template.description}
                  </span>
                </button>
              ))}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>
                Create {selectedTemplate?.name || "New Page"}
              </DialogTitle>
              <DialogDescription>
                Enter the page details. You can edit sections after creating the page.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title (English)</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        title: e.target.value,
                        slug: formData.slug || slugify(e.target.value),
                      });
                    }}
                    placeholder="Page title"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title_so">Title (Somali)</Label>
                  <Input
                    id="title_so"
                    value={formData.title_so}
                    onChange={(e) => setFormData({ ...formData, title_so: e.target.value })}
                    placeholder="Cinwaanka bogga"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">URL Slug</Label>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">/page/</span>
                  <Input
                    id="slug"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="page-url-slug"
                    className="flex-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="description">Description (English)</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Brief description..."
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description_so">Description (Somali)</Label>
                  <Textarea
                    id="description_so"
                    value={formData.description_so}
                    onChange={(e) => setFormData({ ...formData, description_so: e.target.value })}
                    placeholder="Sharaxaad kooban..."
                    rows={2}
                  />
                </div>
              </div>

              <DialogFooter className="gap-2">
                <Button type="button" variant="outline" onClick={handleBack}>
                  Back
                </Button>
                <Button type="submit" disabled={isCreating}>
                  {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Page
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function EditPageDialog({ 
  page,
  open, 
  onOpenChange 
}: { 
  page: Page;
  open: boolean; 
  onOpenChange: (open: boolean) => void;
}) {
  const [formData, setFormData] = useState<PageFormData>({
    title: page.title,
    title_so: page.title_so || "",
    slug: page.slug,
    description: page.description || "",
    description_so: page.description_so || "",
    meta_title: page.meta_title || "",
    meta_description: page.meta_description || "",
  });
  const updateMutation = useUpdatePage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    await updateMutation.mutateAsync({
      id: page.id,
      title: formData.title,
      title_so: formData.title_so || null,
      slug: formData.slug || slugify(formData.title),
      description: formData.description || null,
      description_so: formData.description_so || null,
      meta_title: formData.meta_title || null,
      meta_description: formData.meta_description || null,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Page Settings</DialogTitle>
          <DialogDescription>
            Update page metadata and SEO settings.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Title (English)</Label>
              <Input
                id="edit-title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Page title"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-title_so">Title (Somali)</Label>
              <Input
                id="edit-title_so"
                value={formData.title_so}
                onChange={(e) => setFormData({ ...formData, title_so: e.target.value })}
                placeholder="Cinwaanka bogga"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-slug">URL Slug</Label>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">/page/</span>
              <Input
                id="edit-slug"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="page-url-slug"
                className="flex-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description (English)</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description..."
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description_so">Description (Somali)</Label>
              <Textarea
                id="edit-description_so"
                value={formData.description_so}
                onChange={(e) => setFormData({ ...formData, description_so: e.target.value })}
                placeholder="Sharaxaad kooban..."
                rows={2}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-meta_title">Meta Title (SEO)</Label>
            <Input
              id="edit-meta_title"
              value={formData.meta_title}
              onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
              placeholder="SEO meta title"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-meta_description">Meta Description (SEO)</Label>
            <Textarea
              id="edit-meta_description"
              value={formData.meta_description}
              onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
              placeholder="SEO meta description..."
              rows={2}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function PageActionsDropdown({ 
  page, 
  onEditSettings,
  onDuplicate,
  onTogglePublish,
  onDelete,
  isDeleting,
  isDuplicating,
}: { 
  page: Page;
  onEditSettings: () => void;
  onDuplicate: () => void;
  onTogglePublish: () => void;
  onDelete: () => void;
  isDeleting: boolean;
  isDuplicating: boolean;
}) {
  const navigate = useNavigate();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon">
            <MoreVertical className="h-4 w-4" />
            <span className="sr-only">Open menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={() => navigate(`/admin/pages/${page.id}`)}>
            <PenLine className="mr-2 h-4 w-4" />
            Edit Content
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onEditSettings}>
            <Settings className="mr-2 h-4 w-4" />
            Edit Settings
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onDuplicate} disabled={isDuplicating}>
            {isDuplicating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Copy className="mr-2 h-4 w-4" />
            )}
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {page.is_published && (
            <DropdownMenuItem asChild>
              <a href={`/page/${page.slug}`} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" />
                View Page
              </a>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={onTogglePublish}>
            {page.is_published ? (
              <>
                <EyeOff className="mr-2 h-4 w-4" />
                Unpublish
              </>
            ) : (
              <>
                <Eye className="mr-2 h-4 w-4" />
                Publish
              </>
            )}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem 
            onClick={() => setDeleteDialogOpen(true)}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Page</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{page.title}"? This action cannot be
              undone and will also delete all sections on this page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                onDelete();
                setDeleteDialogOpen(false);
              }}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export default function Pages() {
  const navigate = useNavigate();
  const { data: pages = [], isLoading } = usePages();
  const deleteMutation = useDeletePage();
  const updateMutation = useUpdatePage();
  const duplicateMutation = useDuplicatePage();
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<Page | null>(null);

  const filteredPages = pages.filter(
    (page) =>
      page.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      page.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const togglePublish = async (page: Page) => {
    await updateMutation.mutateAsync({
      id: page.id,
      is_published: !page.is_published,
      published_at: !page.is_published ? new Date().toISOString() : null,
    });
  };

  const handleDuplicate = async (page: Page) => {
    const newPage = await duplicateMutation.mutateAsync(page.id);
    navigate(`/admin/pages/${newPage.id}`);
  };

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
            <h1 className="text-2xl font-bold text-foreground">Pages</h1>
            <p className="text-muted-foreground mt-1">
              Create and manage custom landing pages
            </p>
          </div>
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Page
          </Button>
        </div>

        <div className="mb-6">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pages..."
              className="pl-10"
            />
          </div>
        </div>

        {filteredPages.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No pages found</p>
            <p className="text-sm">Create your first custom page to get started.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredPages.map((page) => (
              <Card key={page.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold truncate">{page.title}</h3>
                        <Badge variant={page.is_published ? "default" : "secondary"}>
                          {page.is_published ? "Published" : "Draft"}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">/page/{page.slug}</p>
                      {page.description && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                          {page.description}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        Last updated: {format(new Date(page.updated_at), "MMM d, yyyy h:mm a")}
                      </p>
                    </div>
                    <PageActionsDropdown
                      page={page}
                      onEditSettings={() => setEditingPage(page)}
                      onDuplicate={() => handleDuplicate(page)}
                      onTogglePublish={() => togglePublish(page)}
                      onDelete={() => deleteMutation.mutate(page.id)}
                      isDeleting={deleteMutation.isPending}
                      isDuplicating={duplicateMutation.isPending}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <CreatePageDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
        
        {editingPage && (
          <EditPageDialog 
            page={editingPage} 
            open={!!editingPage} 
            onOpenChange={(open) => !open && setEditingPage(null)} 
          />
        )}
      </div>
    </AdminLayout>
  );
}
