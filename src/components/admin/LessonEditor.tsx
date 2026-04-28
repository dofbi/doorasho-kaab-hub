import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  GripVertical,
  Trash2,
  ChevronDown,
  ChevronUp,
  Video,
  Headphones,
  Upload,
  X,
  Loader2,
  Eye,
  EyeOff,
  Save,
  Lock,
  CalendarClock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { RichTextEditor } from "./RichTextEditor";
import { ChapterEditor } from "./ChapterEditor";

interface Lesson {
  id: string;
  course_id: string;
  lesson_number: number;
  title: string;
  description: string | null;
  content: string | null;
  video_url: string | null;
  video_size: string | null;
  audio_url: string | null;
  audio_size: string | null;
  duration: string | null;
  is_published: boolean;
  release_at: string | null;
  drip_days_after: number | null;
  allow_skip_prerequisites: boolean;
}

interface LessonEditorProps {
  courseId: string;
}

export function LessonEditor({ courseId }: LessonEditorProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [expandedLessons, setExpandedLessons] = useState<Set<string>>(new Set());
  const [uploading, setUploading] = useState<string | null>(null);
  const [savingLesson, setSavingLesson] = useState<string | null>(null);

  // Fetch lessons
  const { data: lessons, isLoading } = useQuery({
    queryKey: ["course-lessons", courseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("course_lessons")
        .select("*")
        .eq("course_id", courseId)
        .order("lesson_number", { ascending: true });
      if (error) throw error;
      return data as Lesson[];
    },
    enabled: !!courseId,
  });

  // Add lesson mutation
  const addLessonMutation = useMutation({
    mutationFn: async () => {
      const nextNumber = (lessons?.length || 0) + 1;
      const { data, error } = await supabase
        .from("course_lessons")
        .insert({
          course_id: courseId,
          lesson_number: nextNumber,
          title: `Lesson ${nextNumber}`,
          is_published: false,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (newLesson) => {
      queryClient.invalidateQueries({ queryKey: ["course-lessons", courseId] });
      setExpandedLessons((prev) => new Set([...prev, newLesson.id]));
      toast({ title: "Lesson added" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Update lesson mutation
  const updateLessonMutation = useMutation({
    mutationFn: async (lesson: Partial<Lesson> & { id: string }) => {
      setSavingLesson(lesson.id);
      const { error } = await supabase
        .from("course_lessons")
        .update(lesson)
        .eq("id", lesson.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course-lessons", courseId] });
      toast({ title: "Lesson saved" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
    onSettled: () => {
      setSavingLesson(null);
    },
  });

  // Delete lesson mutation
  const deleteLessonMutation = useMutation({
    mutationFn: async (lessonId: string) => {
      const { error } = await supabase
        .from("course_lessons")
        .delete()
        .eq("id", lessonId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course-lessons", courseId] });
      toast({ title: "Lesson deleted" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Reorder mutation
  const reorderMutation = useMutation({
    mutationFn: async ({ lessonId, direction }: { lessonId: string; direction: "up" | "down" }) => {
      if (!lessons) return;
      
      const lessonIndex = lessons.findIndex((l) => l.id === lessonId);
      const swapIndex = direction === "up" ? lessonIndex - 1 : lessonIndex + 1;
      
      if (swapIndex < 0 || swapIndex >= lessons.length) return;
      
      const lesson = lessons[lessonIndex];
      const swapLesson = lessons[swapIndex];
      
      // Swap lesson numbers
      await supabase
        .from("course_lessons")
        .update({ lesson_number: swapLesson.lesson_number })
        .eq("id", lesson.id);
        
      await supabase
        .from("course_lessons")
        .update({ lesson_number: lesson.lesson_number })
        .eq("id", swapLesson.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["course-lessons", courseId] });
    },
  });

  const formatFileSize = (bytes: number): string => {
    const sizeInMB = (bytes / (1024 * 1024)).toFixed(2);
    return parseFloat(sizeInMB) < 1 
      ? `${(bytes / 1024).toFixed(0)} KB` 
      : `${sizeInMB} MB`;
  };

  const handleMediaUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    lessonId: string,
    mediaType: "video" | "audio"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxSize = mediaType === "video" ? 500 * 1024 * 1024 : 100 * 1024 * 1024;
    
    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: `Maximum file size is ${mediaType === "video" ? "500MB" : "100MB"}`,
        variant: "destructive",
      });
      return;
    }

    setUploading(`${lessonId}-${mediaType}`);
    
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const filePath = `lessons/${mediaType}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("course-media")
        .upload(filePath, file, { cacheControl: '31536000' });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("course-media")
        .getPublicUrl(filePath);

      const updateData: Partial<Lesson> & { id: string } = { id: lessonId };
      
      if (mediaType === "video") {
        updateData.video_url = urlData.publicUrl;
        updateData.video_size = formatFileSize(file.size);
      } else {
        updateData.audio_url = urlData.publicUrl;
        updateData.audio_size = formatFileSize(file.size);
      }

      await updateLessonMutation.mutateAsync(updateData);
      
      toast({ title: "File uploaded" });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(null);
    }
  };

  const toggleExpanded = (lessonId: string) => {
    setExpandedLessons((prev) => {
      const next = new Set(prev);
      if (next.has(lessonId)) {
        next.delete(lessonId);
      } else {
        next.add(lessonId);
      }
      return next;
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Course Lessons</CardTitle>
        <Button
          type="button"
          size="sm"
          onClick={() => addLessonMutation.mutate()}
          disabled={addLessonMutation.isPending}
        >
          {addLessonMutation.isPending ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Plus className="h-4 w-4 mr-2" />
          )}
          Add Lesson
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {!lessons || lessons.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>No lessons yet. Click "Add Lesson" to create your first lesson.</p>
          </div>
        ) : (
          lessons.map((lesson, index) => (
            <Collapsible
              key={lesson.id}
              open={expandedLessons.has(lesson.id)}
              onOpenChange={() => toggleExpanded(lesson.id)}
            >
              <div className="border border-border rounded-lg overflow-hidden">
                {/* Lesson Header */}
                <CollapsibleTrigger asChild>
                  <div className="flex items-center gap-3 p-3 bg-muted/50 cursor-pointer hover:bg-muted transition-colors">
                    <GripVertical className="h-5 w-5 text-muted-foreground shrink-0" />
                    <div className="flex items-center justify-center h-7 w-7 rounded-full bg-primary text-primary-foreground text-sm font-medium shrink-0">
                      {lesson.lesson_number}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">{lesson.title}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {lesson.duration && <span>{lesson.duration}</span>}
                        {lesson.video_url && (
                          <span className="flex items-center gap-1">
                            <Video className="h-3 w-3" /> Video
                          </span>
                        )}
                        {lesson.audio_url && (
                          <span className="flex items-center gap-1">
                            <Headphones className="h-3 w-3" /> Audio
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {lesson.is_published ? (
                        <Eye className="h-4 w-4 text-success" />
                      ) : (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          reorderMutation.mutate({ lessonId: lesson.id, direction: "up" });
                        }}
                        disabled={index === 0}
                      >
                        <ChevronUp className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          reorderMutation.mutate({ lessonId: lesson.id, direction: "down" });
                        }}
                        disabled={index === lessons.length - 1}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CollapsibleTrigger>

                {/* Lesson Content */}
                <CollapsibleContent>
                  <div className="p-4 space-y-4 border-t border-border">
                    {/* Basic Info */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Lesson Title *</Label>
                        <Input
                          defaultValue={lesson.title}
                          onBlur={(e) => {
                            if (e.target.value !== lesson.title) {
                              updateLessonMutation.mutate({ id: lesson.id, title: e.target.value });
                            }
                          }}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Lesson Title (Somali)</Label>
                        <Input
                          defaultValue={(lesson as any).title_so || ""}
                          onBlur={(e) => {
                            if (e.target.value !== ((lesson as any).title_so || "")) {
                              updateLessonMutation.mutate({ id: lesson.id, title: lesson.title, ...(({ title_so: e.target.value || null }) as any) } as any);
                            }
                          }}
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Duration</Label>
                        <Input
                          placeholder="e.g., 10 min"
                          defaultValue={lesson.duration || ""}
                          onBlur={(e) => {
                            if (e.target.value !== (lesson.duration || "")) {
                              updateLessonMutation.mutate({ id: lesson.id, duration: e.target.value || null });
                            }
                          }}
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea
                          placeholder="Brief description of this lesson..."
                          rows={2}
                          defaultValue={lesson.description || ""}
                          onBlur={(e) => {
                            if (e.target.value !== (lesson.description || "")) {
                              updateLessonMutation.mutate({ id: lesson.id, description: e.target.value || null });
                            }
                          }}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Description (Somali)</Label>
                        <Textarea
                          placeholder="Somali description..."
                          rows={2}
                          defaultValue={(lesson as any).description_so || ""}
                          onBlur={(e) => {
                            if (e.target.value !== ((lesson as any).description_so || "")) {
                              updateLessonMutation.mutate({ id: lesson.id, ...(({ description_so: e.target.value || null }) as any) } as any);
                            }
                          }}
                        />
                      </div>
                    </div>

                    {/* Lesson Content */}
                    <div className="space-y-2">
                      <Label>Lesson Content</Label>
                      <RichTextEditor
                        content={lesson.content || ""}
                        onChange={() => {}}
                        onBlur={(value) => {
                          if (value !== (lesson.content || "")) {
                            updateLessonMutation.mutate({ id: lesson.id, content: value || null });
                          }
                        }}
                        placeholder="Write lesson content..."
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Lesson Content (Somali)</Label>
                      <RichTextEditor
                        content={(lesson as any).content_so || ""}
                        onChange={() => {}}
                        onBlur={(value) => {
                          if (value !== ((lesson as any).content_so || "")) {
                            updateLessonMutation.mutate({ id: lesson.id, ...(({ content_so: value || null }) as any) } as any);
                          }
                        }}
                        placeholder="Somali content..."
                      />
                    </div>

                    {/* Chapters */}
                    <div className="border-t border-border pt-4">
                      <ChapterEditor lessonId={lesson.id} />
                    </div>

                    {/* Media Uploads */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {/* Video Upload */}
                      <div className="space-y-2">
                        <Label>Video</Label>
                        {lesson.video_url ? (
                          <div className="rounded-lg border border-border overflow-hidden">
                            <div className="flex items-center gap-2 p-2 bg-muted">
                              <Video className="h-5 w-5 text-primary" />
                              <span className="text-xs text-muted-foreground flex-1 truncate">
                                {lesson.video_size}
                              </span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => updateLessonMutation.mutate({ 
                                  id: lesson.id, 
                                  video_url: null, 
                                  video_size: null 
                                })}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                            <video 
                              src={lesson.video_url} 
                              controls 
                              className="w-full max-h-32"
                              preload="metadata"
                            />
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center h-24 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                            {uploading === `${lesson.id}-video` ? (
                              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                            ) : (
                              <>
                                <Upload className="h-5 w-5 text-muted-foreground mb-1" />
                                <span className="text-xs text-muted-foreground">Upload video (max 500MB)</span>
                              </>
                            )}
                            <input
                              type="file"
                              accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                              className="hidden"
                              onChange={(e) => handleMediaUpload(e, lesson.id, "video")}
                              disabled={uploading !== null}
                            />
                          </label>
                        )}
                      </div>

                      {/* Audio Upload */}
                      <div className="space-y-2">
                        <Label>Audio</Label>
                        {lesson.audio_url ? (
                          <div className="rounded-lg border border-border overflow-hidden">
                            <div className="flex items-center gap-2 p-2 bg-muted">
                              <Headphones className="h-5 w-5 text-secondary" />
                              <span className="text-xs text-muted-foreground flex-1 truncate">
                                {lesson.audio_size}
                              </span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => updateLessonMutation.mutate({ 
                                  id: lesson.id, 
                                  audio_url: null, 
                                  audio_size: null 
                                })}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                            <div className="p-2">
                              <audio 
                                src={lesson.audio_url} 
                                controls 
                                className="w-full h-8"
                                preload="metadata"
                              />
                            </div>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center h-24 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                            {uploading === `${lesson.id}-audio` ? (
                              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                            ) : (
                              <>
                                <Upload className="h-5 w-5 text-muted-foreground mb-1" />
                                <span className="text-xs text-muted-foreground">Upload audio (max 100MB)</span>
                              </>
                            )}
                            <input
                              type="file"
                              accept="audio/mpeg,audio/wav,audio/x-m4a,audio/mp4,.mp3,.wav,.m4a"
                              className="hidden"
                              onChange={(e) => handleMediaUpload(e, lesson.id, "audio")}
                              disabled={uploading !== null}
                            />
                          </label>
                        )}
                      </div>
                    </div>

                    {/* Drip Content Scheduling */}
                    <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <CalendarClock className="h-4 w-4 text-primary" />
                        <Label className="text-sm font-medium">Drip Content (Scheduled Release)</Label>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Lock this lesson until a specific date, OR unlock it a number of days after the course start. Leave both blank to make it available immediately.
                      </p>
                      <p className="text-xs text-muted-foreground italic">
                        Note: Lessons are also gated sequentially — learners must finish all chapters of prior lessons before this lesson unlocks (in addition to any date rule above).
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label className="text-xs">Release Date & Time</Label>
                          <Input
                            type="datetime-local"
                            defaultValue={lesson.release_at ? new Date(lesson.release_at).toISOString().slice(0, 16) : ""}
                            onBlur={(e) => {
                              const newVal = e.target.value ? new Date(e.target.value).toISOString() : null;
                              if (newVal !== lesson.release_at) {
                                updateLessonMutation.mutate({ id: lesson.id, release_at: newVal } as any);
                              }
                            }}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs">Or unlock after (days from course start)</Label>
                          <Input
                            type="number"
                            min={0}
                            placeholder="e.g., 7"
                            defaultValue={lesson.drip_days_after ?? ""}
                            onBlur={(e) => {
                              const v = e.target.value === "" ? null : parseInt(e.target.value, 10);
                              if (v !== lesson.drip_days_after) {
                                updateLessonMutation.mutate({ id: lesson.id, drip_days_after: Number.isNaN(v as number) ? null : v } as any);
                              }
                            }}
                          />
                        </div>
                      </div>
                      <div className="flex items-start gap-2 pt-2 border-t border-border">
                        <Switch
                          id={`skip-prereq-${lesson.id}`}
                          checked={lesson.allow_skip_prerequisites ?? false}
                          onCheckedChange={(checked) =>
                            updateLessonMutation.mutate({ id: lesson.id, allow_skip_prerequisites: checked } as any)
                          }
                        />
                        <div className="space-y-0.5">
                          <Label htmlFor={`skip-prereq-${lesson.id}`} className="text-sm cursor-pointer">
                            Allow skipping prerequisites
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            When enabled, learners can open this lesson without completing prior lesson chapters.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-border">
                      <div className="flex items-center gap-2">
                        <Switch
                          id={`publish-${lesson.id}`}
                          checked={lesson.is_published}
                          onCheckedChange={(checked) => 
                            updateLessonMutation.mutate({ id: lesson.id, is_published: checked })
                          }
                        />
                        <Label htmlFor={`publish-${lesson.id}`} className="text-sm">
                          Published
                        </Label>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {savingLesson === lesson.id && (
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Loader2 className="h-3 w-3 animate-spin" /> Saving...
                          </span>
                        )}
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                              <Trash2 className="h-4 w-4 mr-1" />
                              Delete
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Lesson?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete "{lesson.title}" and all its content. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteLessonMutation.mutate(lesson.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </div>
                </CollapsibleContent>
              </div>
            </Collapsible>
          ))
        )}
      </CardContent>
    </Card>
  );
}
