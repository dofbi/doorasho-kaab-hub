import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus, Trash2, ChevronDown, ChevronUp, Loader2, GripVertical, BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Collapsible, CollapsibleContent, CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { RichTextEditor } from "./RichTextEditor";
import { QuizEditor } from "./QuizEditor";

interface Chapter {
  id: string;
  lesson_id: string;
  title: string;
  title_so: string | null;
  content: string | null;
  content_so: string | null;
  sort_order: number;
}

interface ChapterEditorProps {
  lessonId: string;
}

export function ChapterEditor({ lessonId }: ChapterEditorProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());

  const { data: chapters, isLoading } = useQuery({
    queryKey: ["lesson-chapters", lessonId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lesson_chapters")
        .select("*")
        .eq("lesson_id", lessonId)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data as Chapter[];
    },
    enabled: !!lessonId,
  });

  const addChapterMutation = useMutation({
    mutationFn: async () => {
      const nextOrder = (chapters?.length || 0) + 1;
      const { data, error } = await supabase
        .from("lesson_chapters")
        .insert({
          lesson_id: lessonId,
          title: `Chapter ${nextOrder}`,
          sort_order: nextOrder,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (newChapter) => {
      queryClient.invalidateQueries({ queryKey: ["lesson-chapters", lessonId] });
      setExpandedChapters((prev) => new Set([...prev, newChapter.id]));
      toast({ title: "Chapter added" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateChapterMutation = useMutation({
    mutationFn: async (chapter: Partial<Chapter> & { id: string }) => {
      const { error } = await supabase
        .from("lesson_chapters")
        .update(chapter)
        .eq("id", chapter.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lesson-chapters", lessonId] });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteChapterMutation = useMutation({
    mutationFn: async (chapterId: string) => {
      const { error } = await supabase
        .from("lesson_chapters")
        .delete()
        .eq("id", chapterId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lesson-chapters", lessonId] });
      toast({ title: "Chapter deleted" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: async ({ chapterId, direction }: { chapterId: string; direction: "up" | "down" }) => {
      if (!chapters) return;
      const idx = chapters.findIndex((c) => c.id === chapterId);
      const swapIdx = direction === "up" ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= chapters.length) return;
      
      await supabase.from("lesson_chapters").update({ sort_order: chapters[swapIdx].sort_order }).eq("id", chapters[idx].id);
      await supabase.from("lesson_chapters").update({ sort_order: chapters[idx].sort_order }).eq("id", chapters[swapIdx].id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lesson-chapters", lessonId] });
    },
  });

  const toggleExpanded = (id: string) => {
    setExpandedChapters((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  if (isLoading) {
    return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-semibold flex items-center gap-2">
          <BookOpen className="h-4 w-4" /> Chapters
        </Label>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => addChapterMutation.mutate()}
          disabled={addChapterMutation.isPending}
        >
          {addChapterMutation.isPending ? (
            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
          ) : (
            <Plus className="h-3 w-3 mr-1" />
          )}
          Add Chapter
        </Button>
      </div>

      {(!chapters || chapters.length === 0) ? (
        <p className="text-xs text-muted-foreground py-2">No chapters yet.</p>
      ) : (
        chapters.map((chapter, index) => (
          <Collapsible
            key={chapter.id}
            open={expandedChapters.has(chapter.id)}
            onOpenChange={() => toggleExpanded(chapter.id)}
          >
            <div className="border border-border rounded-md overflow-hidden">
              <CollapsibleTrigger asChild>
                <div className="flex items-center gap-2 p-2 bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors">
                  <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-xs font-medium bg-secondary/20 text-secondary-foreground px-2 py-0.5 rounded">
                    Ch. {index + 1}
                  </span>
                  <span className="text-sm font-medium truncate flex-1">{chapter.title}</span>
                  <div className="flex items-center gap-0.5">
                    <Button type="button" variant="ghost" size="icon" className="h-6 w-6"
                      onClick={(e) => { e.stopPropagation(); reorderMutation.mutate({ chapterId: chapter.id, direction: "up" }); }}
                      disabled={index === 0}>
                      <ChevronUp className="h-3 w-3" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" className="h-6 w-6"
                      onClick={(e) => { e.stopPropagation(); reorderMutation.mutate({ chapterId: chapter.id, direction: "down" }); }}
                      disabled={index === chapters.length - 1}>
                      <ChevronDown className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="p-3 space-y-3 border-t border-border">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Title *</Label>
                      <Input
                        defaultValue={chapter.title}
                        onBlur={(e) => {
                          if (e.target.value !== chapter.title)
                            updateChapterMutation.mutate({ id: chapter.id, title: e.target.value });
                        }}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Title (Somali)</Label>
                      <Input
                        defaultValue={chapter.title_so || ""}
                        onBlur={(e) => {
                          if (e.target.value !== (chapter.title_so || ""))
                            updateChapterMutation.mutate({ id: chapter.id, title_so: e.target.value || null });
                        }}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <Label className="text-xs">Content</Label>
                    <RichTextEditor
                      content={chapter.content || ""}
                      onChange={() => {}}
                      onBlur={(value) => {
                        if (value !== (chapter.content || ""))
                          updateChapterMutation.mutate({ id: chapter.id, content: value || null });
                      }}
                      placeholder="Chapter content..."
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Content (Somali)</Label>
                    <RichTextEditor
                      content={chapter.content_so || ""}
                      onChange={() => {}}
                      onBlur={(value) => {
                        if (value !== (chapter.content_so || ""))
                          updateChapterMutation.mutate({ id: chapter.id, content_so: value || null });
                      }}
                      placeholder="Somali content..."
                    />
                  </div>

                  {/* Quiz Section */}
                  <QuizEditor chapterId={chapter.id} />

                  <div className="flex justify-end pt-2 border-t border-border">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button type="button" variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                          <Trash2 className="h-3 w-3 mr-1" /> Delete Chapter
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Chapter?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete "{chapter.title}" and all its quizzes.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteChapterMutation.mutate(chapter.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CollapsibleContent>
            </div>
          </Collapsible>
        ))
      )}
    </div>
  );
}
