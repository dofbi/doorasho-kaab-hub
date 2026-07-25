import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  Loader2,
  Upload,
  X,
  FileText,
  Newspaper,
  BookOpen,
  ClipboardCheck,
  Image as ImageIcon,
  Eye,
  Edit,
  Video,
  Headphones,
  Check,
  ChevronsUpDown,
  Link as LinkIcon,
  CalendarIcon,
} from "lucide-react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { ArticlePreview } from "@/components/admin/ArticlePreview";
import { VersionHistory } from "@/components/admin/VersionHistory";
import { LessonEditor } from "@/components/admin/LessonEditor";
import { GalleryManager } from "@/components/admin/GalleryManager";
import type { GalleryImage } from "@/components/shared/GalleryGrid";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useCategories, type ContentType as CategoryContentType } from "@/hooks/useCategories";
import { useTags } from "@/hooks/useTags";
import { cn } from "@/lib/utils";
import type { Database } from "@/integrations/supabase/types";

type ContentType = Database["public"]["Enums"]["content_type"];

const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};



const baseSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(200),
  title_so: z.string().max(200).optional(),
  excerpt: z.string().max(500).optional(),
  excerpt_so: z.string().max(500).optional(),
  body: z.string().optional(),
  body_so: z.string().optional(),
  category: z.string().min(1, "Category is required"),
  tags: z.string().optional(),
  is_published: z.boolean().default(false),
  published_at: z.date().optional(),
  source: z.string().max(200).optional(),
  source_url: z.string().optional(),
});

const resourceSchema = baseSchema.extend({
  file_url: z.string().optional(),
  file_size: z.string().optional(),
  file_type: z.string().optional(),
  updated_date: z.string().optional(),
  document_language: z.string().optional(),
});

const newsSchema = baseSchema.extend({
  region: z.string().optional(),
  featured: z.boolean().default(false),
  featured_image: z.string().optional(),
});

const courseSchema = baseSchema.extend({
  duration: z.string().optional(),
  lessons: z.coerce.number().optional(),
  featured: z.boolean().default(false),
  featured_image: z.string().optional(),
  video_url: z.string().optional(),
  video_size: z.string().optional(),
  audio_url: z.string().optional(),
  audio_size: z.string().optional(),
});

const voterGuideSchema = baseSchema.extend({
  file_url: z.string().optional(),
  file_size: z.string().optional(),
  file_type: z.string().optional(),
});

type FormValues = z.infer<typeof baseSchema> & {
  file_url?: string;
  file_size?: string;
  file_type?: string;
  updated_date?: string;
  document_language?: string;
  region?: string;
  featured?: boolean;
  featured_image?: string;
  duration?: string;
  lessons?: number;
  video_url?: string;
  video_size?: string;
  audio_url?: string;
  audio_size?: string;
  source?: string;
  source_url?: string;
  published_at?: Date;
};

const contentTypeConfig: Record<
  ContentType,
  { label: string; icon: React.ElementType }
> = {
  resource: { label: "Resource Document", icon: FileText },
  news: { label: "News Article", icon: Newspaper },
  course: { label: "Course", icon: BookOpen },
  voter_guide: { label: "Voter Guide Item", icon: ClipboardCheck },
};

export default function ContentForm() {
  const { type, id } = useParams<{ type: ContentType; id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [viewMode, setViewMode] = useState<"edit" | "preview">("edit");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [tagPopoverOpen, setTagPopoverOpen] = useState(false);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);

  const isEditing = id !== "new";

  const contentType = type as ContentType;
  const config = contentTypeConfig[contentType];

  // Fetch dynamic categories and tags for this content type
  const { data: categories = [], isLoading: loadingCategories } = useCategories(contentType as CategoryContentType);
  const { data: tags = [], isLoading: loadingTags } = useTags(contentType as CategoryContentType);

  const getSchema = () => {
    switch (contentType) {
      case "resource":
        return resourceSchema;
      case "news":
        return newsSchema;
      case "course":
        return courseSchema;
      case "voter_guide":
        return voterGuideSchema;
      default:
        return baseSchema;
    }
  };

  const form = useForm<FormValues>({
    resolver: zodResolver(getSchema()),
    defaultValues: {
      title: "",
      title_so: "",
      excerpt: "",
      excerpt_so: "",
      body: "",
      body_so: "",
      category: "",
      tags: "",
      is_published: false,
      published_at: undefined,
      featured: false,
      region: "National",
      duration: "",
      lessons: 0,
      video_url: "",
      video_size: "",
      audio_url: "",
      audio_size: "",
      source: "",
      source_url: "",
      updated_date: "",
      document_language: "",
    },
  });

  // Fetch existing content if editing
  const { data: existingContent, isLoading: loadingContent } = useQuery({
    queryKey: ["content-item", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_items")
        .select("*")
        .eq("id", id!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: isEditing && !!id && id !== "new",
  });

  // Populate form when editing
  useEffect(() => {
    if (existingContent) {
      const metadata = existingContent.metadata as Record<string, unknown> | null;
      // Set selected tags from existing content
      if (existingContent.tags) {
        setSelectedTags(existingContent.tags);
      }
      // Load gallery images from metadata
      const rawGallery = (metadata?.gallery as unknown);
      setGallery(Array.isArray(rawGallery) ? (rawGallery as GalleryImage[]) : []);

      form.reset({
        title: existingContent.title,
        title_so: (metadata?.title_so as string) || "",
        excerpt: existingContent.excerpt || "",
        excerpt_so: (metadata?.excerpt_so as string) || "",
        body: existingContent.body || "",
        body_so: (metadata?.body_so as string) || "",
        category: existingContent.category || "",
        tags: existingContent.tags?.join(", ") || "",
        is_published: existingContent.is_published ?? false,
        published_at: existingContent.published_at ? new Date(existingContent.published_at) : undefined,
        featured_image: existingContent.featured_image || "",
        // Type-specific fields from metadata
        file_url: (metadata?.file_url as string) || "",
        file_size: (metadata?.file_size as string) || "",
        file_type: (metadata?.file_type as string) || "",
        region: (metadata?.region as string) || "National",
        featured: (metadata?.featured as boolean) || false,
        duration: (metadata?.duration as string) || "",
        lessons: (metadata?.lessons as number) || 0,
        video_url: (metadata?.video_url as string) || "",
        video_size: (metadata?.video_size as string) || "",
        audio_url: (metadata?.audio_url as string) || "",
        audio_size: (metadata?.audio_size as string) || "",
        source: (metadata?.source as string) || "",
        source_url: (metadata?.source_url as string) || "",
        updated_date: (metadata?.updated_date as string) || "",
        document_language: (metadata?.document_language as string) || "",
      });
    }
  }, [existingContent, form]);

  const saveMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const tags = values.tags
        ? values.tags.split(",").map((t) => t.trim()).filter(Boolean)
        : null;

      // Build metadata based on content type - always include source fields
      let metadata: Record<string, unknown> = {
        source: values.source || null,
        source_url: values.source_url || null,
        title_so: values.title_so || null,
        excerpt_so: values.excerpt_so || null,
        body_so: values.body_so || null,
      };
      if (contentType === "resource") {
        metadata = {
          ...metadata,
          file_url: values.file_url,
          file_size: values.file_size,
          file_type: values.file_type,
          updated_date: values.updated_date,
          document_language: values.document_language,
        };
      } else if (contentType === "news") {
        metadata = {
          ...metadata,
          region: values.region,
          featured: values.featured,
          gallery,
        };

      } else if (contentType === "course") {
        metadata = {
          ...metadata,
          duration: values.duration,
          lessons: values.lessons,
          featured: values.featured,
          video_url: values.video_url,
          video_size: values.video_size,
          audio_url: values.audio_url,
          audio_size: values.audio_size,
        };
      } else if (contentType === "voter_guide") {
        metadata = {
          ...metadata,
          file_url: values.file_url,
          file_size: values.file_size,
          file_type: values.file_type,
          video_size: values.video_size,
          audio_url: values.audio_url,
          audio_size: values.audio_size,
        };
      }

      const payload = {
        title: values.title,
        slug: generateSlug(values.title),
        excerpt: values.excerpt || null,
        body: values.body || null,
        category: values.category,
        tags,
        content_type: contentType,
        is_published: values.is_published,
        published_at: values.is_published
          ? (values.published_at ? values.published_at.toISOString() : new Date().toISOString())
          : null,
        featured_image: values.featured_image || null,
        metadata: metadata as Record<string, unknown> as Record<string, string | number | boolean | null>,
        created_by: user?.id,
      };

      if (isEditing && existingContent) {
        // Save current state as a version before updating
        const { data: latestVersion } = await supabase
          .from("content_versions")
          .select("version_number")
          .eq("content_id", id!)
          .order("version_number", { ascending: false })
          .limit(1)
          .maybeSingle();

        const nextVersionNumber = (latestVersion?.version_number || 0) + 1;

        // Create version from existing content
        await supabase.from("content_versions").insert({
          content_id: id!,
          version_number: nextVersionNumber,
          title: existingContent.title,
          excerpt: existingContent.excerpt,
          body: existingContent.body,
          category: existingContent.category,
          tags: existingContent.tags,
          featured_image: existingContent.featured_image,
          metadata: existingContent.metadata as Record<string, string | number | boolean | null>,
          created_by: user?.id,
          change_summary: `Saved before update`,
        });

        // Now update the content
        const { error } = await supabase
          .from("content_items")
          .update(payload)
          .eq("id", id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("content_items").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["content-items"] });
      queryClient.invalidateQueries({ queryKey: ["content-versions"] });
      toast({
        title: isEditing ? "Content updated" : "Content created",
        description: `Your ${config.label.toLowerCase()} has been saved.`,
      });
      navigate("/admin/content");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save content.",
        variant: "destructive",
      });
    },
  });

  // Handle reverting to a previous version
  const handleRevertToVersion = (version: {
    title: string;
    excerpt: string | null;
    body: string | null;
    category: string | null;
    tags: string[] | null;
    featured_image: string | null;
    metadata: Record<string, unknown> | null;
  }) => {
    const metadata = version.metadata;
    form.reset({
      title: version.title,
      excerpt: version.excerpt || "",
      body: version.body || "",
      category: version.category || "",
      tags: version.tags?.join(", ") || "",
      is_published: form.getValues("is_published"), // Keep current publish state
      featured_image: version.featured_image || "",
      file_url: (metadata?.file_url as string) || "",
      file_size: (metadata?.file_size as string) || "",
      file_type: (metadata?.file_type as string) || "",
      region: (metadata?.region as string) || "National",
      featured: (metadata?.featured as boolean) || false,
      duration: (metadata?.duration as string) || "",
      lessons: (metadata?.lessons as number) || 0,
      video_url: (metadata?.video_url as string) || "",
      video_size: (metadata?.video_size as string) || "",
      audio_url: (metadata?.audio_url as string) || "",
      audio_size: (metadata?.audio_size as string) || "",
      source: (metadata?.source as string) || "",
      source_url: (metadata?.source_url as string) || "",
      updated_date: (metadata?.updated_date as string) || "",
    });
  };

  const formatFileSize = (bytes: number): string => {
    const sizeInMB = (bytes / (1024 * 1024)).toFixed(2);
    return parseFloat(sizeInMB) < 1 
      ? `${(bytes / 1024).toFixed(0)} KB` 
      : `${sizeInMB} MB`;
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>, 
    field: "file" | "image" | "video" | "audio"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size limits for media files
    const isMedia = field === "video" || field === "audio";
    const maxSize = field === "video" ? 500 * 1024 * 1024 : 100 * 1024 * 1024; // 500MB video, 100MB audio

    if (isMedia && file.size > maxSize) {
      toast({
        title: "File too large",
        description: `Maximum file size is ${field === "video" ? "500MB" : "100MB"}`,
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const bucket = isMedia ? "course-media" : "content-files";
      const filePath = isMedia ? `course/${field}/${fileName}` : `images/${contentType}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, { cacheControl: '31536000' });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath);

      const sizeStr = formatFileSize(file.size);

      if (field === "file") {
        form.setValue("file_url", urlData.publicUrl);
        form.setValue("file_size", sizeStr);
        form.setValue("file_type", fileExt?.toUpperCase() || "FILE");
      } else if (field === "image") {
        form.setValue("featured_image", urlData.publicUrl);
      } else if (field === "video") {
        form.setValue("video_url", urlData.publicUrl);
        form.setValue("video_size", sizeStr);
      } else if (field === "audio") {
        form.setValue("audio_url", urlData.publicUrl);
        form.setValue("audio_size", sizeStr);
      }

      toast({ title: "File uploaded", description: "File uploaded successfully." });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  if (loadingContent) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </AdminLayout>
    );
  }

  const Icon = config.icon;

  const watchedValues = form.watch();

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 max-w-4xl">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/admin/content")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  {isEditing ? "Edit" : "New"} {config.label}
                </h1>
                <p className="text-muted-foreground">
                  {isEditing ? "Update the content details" : "Create a new content item"}
                </p>
              </div>
            </div>
          </div>

          {/* Edit/Preview Toggle - Only for news articles */}
          {contentType === "news" && (
            <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "edit" | "preview")}>
              <TabsList>
                <TabsTrigger value="edit" className="gap-2">
                  <Edit className="h-4 w-4" />
                  Edit
                </TabsTrigger>
                <TabsTrigger value="preview" className="gap-2">
                  <Eye className="h-4 w-4" />
                  Preview
                </TabsTrigger>
              </TabsList>
            </Tabs>
          )}
        </div>

        {/* Preview Mode */}
        {viewMode === "preview" && contentType === "news" ? (
          <div className="border border-border rounded-lg overflow-hidden bg-card">
            <ArticlePreview
              title={watchedValues.title}
              excerpt={watchedValues.excerpt}
              body={watchedValues.body}
              category={watchedValues.category}
              region={watchedValues.region}
              featured_image={watchedValues.featured_image}
              published_at={existingContent?.published_at || undefined}
              gallery={gallery}
            />

          </div>
        ) : (
          /* Edit Mode */
          <div className="max-w-4xl">
            <Form {...form}>
              <form onSubmit={form.handleSubmit((v) => saveMutation.mutate(v))} className="space-y-6">
            {/* Basic Info */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title *</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter title..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="title_so"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title (Somali)</FormLabel>
                      <FormControl>
                        <Input placeholder="Geli cinwaanka (Soomaali)..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="excerpt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {contentType === "resource" ? "Description" : "Excerpt"}
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Brief description..."
                          className="resize-none"
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="excerpt_so"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {contentType === "resource" ? "Description (Somali)" : "Excerpt (Somali)"}
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Sharaxaad gaaban (Soomaali)..."
                          className="resize-none"
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={loadingCategories ? "Loading..." : "Select category"} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.length === 0 && !loadingCategories ? (
                              <div className="p-2 text-sm text-muted-foreground text-center">
                                No categories found. Create some in Categories settings.
                              </div>
                            ) : (
                              categories.map((cat) => (
                                <SelectItem key={cat.id} value={cat.name}>
                                  {cat.name}
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="tags"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Tags</FormLabel>
                        <Popover open={tagPopoverOpen} onOpenChange={setTagPopoverOpen}>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant="outline"
                                role="combobox"
                                className={cn(
                                  "justify-between font-normal",
                                  selectedTags.length === 0 && "text-muted-foreground"
                                )}
                              >
                                {selectedTags.length === 0
                                  ? (loadingTags ? "Loading..." : "Select tags")
                                  : `${selectedTags.length} tag(s) selected`}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-[300px] p-0" align="start">
                            <Command>
                              <CommandInput placeholder="Search tags..." />
                              <CommandList>
                                <CommandEmpty>
                                  {tags.length === 0 
                                    ? "No tags found. Create some in Tags settings."
                                    : "No matching tags."
                                  }
                                </CommandEmpty>
                                <CommandGroup>
                                  {tags.map((tag) => {
                                    const isSelected = selectedTags.includes(tag.name);
                                    return (
                                      <CommandItem
                                        key={tag.id}
                                        value={tag.name}
                                        onSelect={() => {
                                          const newTags = isSelected
                                            ? selectedTags.filter((t) => t !== tag.name)
                                            : [...selectedTags, tag.name];
                                          setSelectedTags(newTags);
                                          field.onChange(newTags.join(", "));
                                        }}
                                      >
                                        <div
                                          className={cn(
                                            "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                                            isSelected
                                              ? "bg-primary text-primary-foreground"
                                              : "opacity-50 [&_svg]:invisible"
                                          )}
                                        >
                                          <Check className="h-3 w-3" />
                                        </div>
                                        {tag.name}
                                      </CommandItem>
                                    );
                                  })}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        {selectedTags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {selectedTags.map((tagName) => (
                              <Badge
                                key={tagName}
                                variant="secondary"
                                className="cursor-pointer"
                                onClick={() => {
                                  const newTags = selectedTags.filter((t) => t !== tagName);
                                  setSelectedTags(newTags);
                                  field.onChange(newTags.join(", "));
                                }}
                              >
                                {tagName}
                                <X className="ml-1 h-3 w-3" />
                              </Badge>
                            ))}
                          </div>
                        )}
                        <FormDescription>Click to select multiple tags</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Type-specific fields */}
            {contentType === "resource" && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Document Upload</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <FormLabel>Upload File (PDF, DOCX)</FormLabel>
                      <div className="mt-2">
                        {form.watch("file_url") ? (
                          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                            <FileText className="h-8 w-8 text-primary" />
                            <div className="flex-1">
                              <p className="font-medium text-sm">
                                {form.watch("file_type")} Document
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {form.watch("file_size")}
                              </p>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                form.setValue("file_url", "");
                                form.setValue("file_size", "");
                                form.setValue("file_type", "");
                              }}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                            <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                            <span className="text-sm text-muted-foreground">
                              {uploading ? "Uploading..." : "Click to upload document"}
                            </span>
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx"
                              className="hidden"
                              onChange={(e) => handleFileUpload(e, "file")}
                              disabled={uploading}
                            />
                          </label>
                        )}
                      </div>
                    </div>

                    {/* Updated Date */}
                    <FormField
                      control={form.control}
                      name="updated_date"
                      render={({ field }) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Document Updated Date</FormLabel>
                          <FormDescription>
                            When was this document last updated?
                          </FormDescription>
                          <Popover>
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  variant="outline"
                                  className={cn(
                                    "w-full pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                  )}
                                >
                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                  {field.value ? format(new Date(field.value), "PPP") : "Select date"}
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={field.value ? new Date(field.value) : undefined}
                                onSelect={(date) => field.onChange(date?.toISOString() || "")}
                                initialFocus
                                className="p-3 pointer-events-auto"
                              />
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Document Language */}
                    <FormField
                      control={form.control}
                      name="document_language"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Document Language</FormLabel>
                          <FormDescription>
                            What language is this document written in?
                          </FormDescription>
                          <Select onValueChange={field.onChange} value={field.value || ""}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select language" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Soomaali">Soomaali</SelectItem>
                              <SelectItem value="English">English</SelectItem>
                              <SelectItem value="Arabic">Arabic / Carabi</SelectItem>
                              <SelectItem value="Bilingual">Bilingual / Labo-luuqadle</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Resource Details</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <FormField
                      control={form.control}
                      name="body"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Detailed Content</FormLabel>
                          <FormDescription>
                            Optional. Add additional information, summaries, or key points about this resource.
                          </FormDescription>
                          <FormControl>
                            <div>
                              <RichTextEditor
                                content={field.value || ""}
                                onChange={field.onChange}
                                placeholder="Add detailed resource information..."
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </>
            )}

            {contentType === "news" && (
              <Card>
                <CardHeader>
                  <CardTitle>Article Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="body"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Article Content</FormLabel>
                        <FormControl>
                          <div>
                            <RichTextEditor
                              content={field.value || ""}
                              onChange={field.onChange}
                              placeholder="Write your article content..."
                              gallery={gallery}
                            />
                          </div>

                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="region"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Region</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., Mogadishu, Banadir" 
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="featured"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-lg border p-3">
                          <div>
                            <FormLabel>Featured Article</FormLabel>
                            <FormDescription className="text-xs">
                              Show in featured section
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Featured Image Upload */}
                  <div>
                    <FormLabel>Featured Image</FormLabel>
                    <div className="mt-2">
                      {form.watch("featured_image") ? (
                        <div className="relative">
                          <img
                            src={form.watch("featured_image")}
                            alt="Featured"
                            className="w-full h-48 object-cover rounded-lg"
                          />
                          <Button
                            type="button"
                            variant="secondary"
                            size="icon"
                            className="absolute top-2 right-2"
                            onClick={() => form.setValue("featured_image", "")}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                          <ImageIcon className="h-8 w-8 text-muted-foreground mb-2" />
                          <span className="text-sm text-muted-foreground">
                            {uploading ? "Uploading..." : "Click to upload image"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleFileUpload(e, "image")}
                            disabled={uploading}
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {contentType === "news" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ImageIcon className="h-4 w-4" />
                    Gallery
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    Upload images here, then use the gallery button in the editor toolbar to insert
                    them as a thumbnail grid anywhere in the article. If you don't insert a block,
                    all gallery images appear at the end of the article.
                  </p>
                  <GalleryManager value={gallery} onChange={setGallery} />
                </CardContent>
              </Card>
            )}


            {contentType === "course" && (
              <Card>
                <CardHeader>
                  <CardTitle>Course Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="body"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Course Description</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Detailed course description..."
                            className="resize-none min-h-[150px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="body_so"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Course Description (Somali)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Sharaxaadda koorsada (Soomaali)..."
                            className="resize-none min-h-[150px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid gap-4 sm:grid-cols-3">
                    <FormField
                      control={form.control}
                      name="duration"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Duration</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., 25 min" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="lessons"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Number of Lessons</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="5" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="featured"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-lg border p-3 h-fit">
                          <div>
                            <FormLabel>Featured</FormLabel>
                          </div>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Video Upload */}
                  <div>
                    <FormLabel>Course Video</FormLabel>
                    <div className="mt-2">
                      {form.watch("video_url") ? (
                        <div className="rounded-lg border border-border overflow-hidden">
                          <div className="flex items-center gap-3 p-3 bg-muted">
                            <Video className="h-8 w-8 text-primary" />
                            <div className="flex-1">
                              <p className="font-medium text-sm">Video Uploaded</p>
                              <p className="text-xs text-muted-foreground">
                                {form.watch("video_size")}
                              </p>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                form.setValue("video_url", "");
                                form.setValue("video_size", "");
                              }}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                          <video 
                            src={form.watch("video_url")} 
                            controls 
                            className="w-full max-h-48"
                            preload="metadata"
                          />
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                          <Video className="h-8 w-8 text-muted-foreground mb-2" />
                          <span className="text-sm text-muted-foreground">
                            {uploading ? "Uploading..." : "Click to upload video"}
                          </span>
                          <span className="text-xs text-muted-foreground mt-1">
                            MP4, WebM, MOV (max 500MB)
                          </span>
                          <input
                            type="file"
                            accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                            className="hidden"
                            onChange={(e) => handleFileUpload(e, "video")}
                            disabled={uploading}
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Audio Upload */}
                  <div>
                    <FormLabel>Course Audio</FormLabel>
                    <div className="mt-2">
                      {form.watch("audio_url") ? (
                        <div className="rounded-lg border border-border overflow-hidden">
                          <div className="flex items-center gap-3 p-3 bg-muted">
                            <Headphones className="h-8 w-8 text-secondary" />
                            <div className="flex-1">
                              <p className="font-medium text-sm">Audio Uploaded</p>
                              <p className="text-xs text-muted-foreground">
                                {form.watch("audio_size")}
                              </p>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                form.setValue("audio_url", "");
                                form.setValue("audio_size", "");
                              }}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="p-3">
                            <audio 
                              src={form.watch("audio_url")} 
                              controls 
                              className="w-full"
                              preload="metadata"
                            />
                          </div>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                          <Headphones className="h-8 w-8 text-muted-foreground mb-2" />
                          <span className="text-sm text-muted-foreground">
                            {uploading ? "Uploading..." : "Click to upload audio"}
                          </span>
                          <span className="text-xs text-muted-foreground mt-1">
                            MP3, WAV, M4A (max 100MB)
                          </span>
                          <input
                            type="file"
                            accept="audio/mpeg,audio/wav,audio/x-m4a,audio/mp4,.mp3,.wav,.m4a"
                            className="hidden"
                            onChange={(e) => handleFileUpload(e, "audio")}
                            disabled={uploading}
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Course Thumbnail */}
                  <div>
                    <FormLabel>Course Thumbnail</FormLabel>
                    <div className="mt-2">
                      {form.watch("featured_image") ? (
                        <div className="relative">
                          <img
                            src={form.watch("featured_image")}
                            alt="Thumbnail"
                            className="w-full h-48 object-cover rounded-lg"
                          />
                          <Button
                            type="button"
                            variant="secondary"
                            size="icon"
                            className="absolute top-2 right-2"
                            onClick={() => form.setValue("featured_image", "")}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                          <ImageIcon className="h-8 w-8 text-muted-foreground mb-2" />
                          <span className="text-sm text-muted-foreground">
                            {uploading ? "Uploading..." : "Click to upload thumbnail"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleFileUpload(e, "image")}
                            disabled={uploading}
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Voter Guide specific fields */}
            {contentType === "voter_guide" && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    {form.watch("category") === "Documents" ? "Document Upload" : "Checklist Item"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {form.watch("category") === "Documents" ? (
                    <div>
                      <FormLabel>Upload File (PDF, DOCX)</FormLabel>
                      <div className="mt-2">
                        {form.watch("file_url") ? (
                          <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                            <FileText className="h-8 w-8 text-primary" />
                            <div className="flex-1">
                              <p className="font-medium text-sm">
                                {form.watch("file_type")} Document
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {form.watch("file_size")}
                              </p>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                form.setValue("file_url", "");
                                form.setValue("file_size", "");
                                form.setValue("file_type", "");
                              }}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                            <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                            <span className="text-sm text-muted-foreground">
                              {uploading ? "Uploading..." : "Click to upload document"}
                            </span>
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx"
                              className="hidden"
                              onChange={(e) => handleFileUpload(e, "file")}
                              disabled={uploading}
                            />
                          </label>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-4">
                      <p>Checklist items use the <strong>Title</strong> field above as the checklist text that voters will see.</p>
                      <p className="mt-2">Use the <strong>Description</strong> field to add any additional context for admins.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Source Attribution - For all content types */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LinkIcon className="h-4 w-4" />
                  Source Attribution
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="source"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Source Name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="e.g., National Electoral Commission"
                        />
                      </FormControl>
                      <FormDescription>
                        Credit the organization or entity this content came from
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="source_url"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Source URL</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="https://..."
                        />
                      </FormControl>
                      <FormDescription>
                        Optional link to the original source
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Lesson Editor - Only for courses when editing */}
            {contentType === "course" && isEditing && id && (
              <LessonEditor courseId={id} />
            )}

            {/* Version History - Only when editing */}
            {isEditing && id && (
              <VersionHistory
                contentId={id}
                onRevert={handleRevertToVersion}
              />
            )}

            {/* Publishing Options */}
            <Card>
              <CardHeader>
                <CardTitle>Publishing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="is_published"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-4">
                      <div>
                        <FormLabel className="text-base">Publish Now</FormLabel>
                        <FormDescription>
                          Make this content visible to the public
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="published_at"
                  render={({ field }) => (
                    <FormItem className="flex flex-col rounded-lg border p-4">
                      <FormLabel className="text-base">Published Date</FormLabel>
                      <FormDescription className="mb-2">
                        Optional. If empty, defaults to the current time when publishing.
                      </FormDescription>
                      <div className="flex items-center gap-2">
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                type="button"
                                variant="outline"
                                className={cn(
                                  "w-[260px] pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              initialFocus
                              className={cn("p-3 pointer-events-auto")}
                            />
                          </PopoverContent>
                        </Popover>
                        {field.value && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => field.onChange(undefined)}
                          >
                            Clear
                          </Button>
                        )}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/admin/content")}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {isEditing ? "Update" : "Create"} {config.label}
              </Button>
            </div>
              </form>
            </Form>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
