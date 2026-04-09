import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Loader2, HelpCircle, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Quiz {
  id: string;
  chapter_id: string;
  question: string;
  question_so: string | null;
  options: string[];
  options_so: string[];
  correct_answer_index: number;
  explanation: string | null;
  explanation_so: string | null;
  sort_order: number;
}

interface QuizEditorProps {
  chapterId: string;
}

export function QuizEditor({ chapterId }: QuizEditorProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingQuiz, setEditingQuiz] = useState<string | null>(null);

  const { data: quizzes, isLoading } = useQuery({
    queryKey: ["chapter-quizzes", chapterId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chapter_quizzes")
        .select("*")
        .eq("chapter_id", chapterId)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data || []).map((q: any) => ({
        ...q,
        options: Array.isArray(q.options) ? q.options : [],
        options_so: Array.isArray(q.options_so) ? q.options_so : [],
      })) as Quiz[];
    },
    enabled: !!chapterId,
  });

  const addQuizMutation = useMutation({
    mutationFn: async () => {
      const nextOrder = (quizzes?.length || 0) + 1;
      const { data, error } = await supabase
        .from("chapter_quizzes")
        .insert({
          chapter_id: chapterId,
          question: `Question ${nextOrder}`,
          options: ["Option A", "Option B", "Option C"],
          correct_answer_index: 0,
          sort_order: nextOrder,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (newQuiz) => {
      queryClient.invalidateQueries({ queryKey: ["chapter-quizzes", chapterId] });
      setEditingQuiz(newQuiz.id);
      toast({ title: "Question added" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateQuizMutation = useMutation({
    mutationFn: async (quiz: Partial<Quiz> & { id: string }) => {
      const { error } = await supabase
        .from("chapter_quizzes")
        .update(quiz)
        .eq("id", quiz.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chapter-quizzes", chapterId] });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteQuizMutation = useMutation({
    mutationFn: async (quizId: string) => {
      const { error } = await supabase
        .from("chapter_quizzes")
        .delete()
        .eq("id", quizId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chapter-quizzes", chapterId] });
      toast({ title: "Question deleted" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleOptionChange = (quiz: Quiz, optionIndex: number, value: string, isSomali = false) => {
    const field = isSomali ? "options_so" : "options";
    const current = isSomali ? [...quiz.options_so] : [...quiz.options];
    current[optionIndex] = value;
    updateQuizMutation.mutate({ id: quiz.id, [field]: current });
  };

  const addOption = (quiz: Quiz) => {
    const newOptions = [...quiz.options, `Option ${quiz.options.length + 1}`];
    const newOptionsSo = [...quiz.options_so, ""];
    updateQuizMutation.mutate({ id: quiz.id, options: newOptions, options_so: newOptionsSo });
  };

  const removeOption = (quiz: Quiz, index: number) => {
    if (quiz.options.length <= 2) return;
    const newOptions = quiz.options.filter((_, i) => i !== index);
    const newOptionsSo = quiz.options_so.filter((_, i) => i !== index);
    const newCorrect = quiz.correct_answer_index >= index && quiz.correct_answer_index > 0
      ? quiz.correct_answer_index - 1 : quiz.correct_answer_index;
    updateQuizMutation.mutate({
      id: quiz.id, options: newOptions, options_so: newOptionsSo,
      correct_answer_index: Math.min(newCorrect, newOptions.length - 1),
    });
  };

  if (isLoading) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-semibold flex items-center gap-1">
          <HelpCircle className="h-3 w-3" /> Practice Questions
        </Label>
        <Button type="button" size="sm" variant="outline" className="h-6 text-xs"
          onClick={() => addQuizMutation.mutate()} disabled={addQuizMutation.isPending}>
          {addQuizMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3 mr-1" />}
          Add Question
        </Button>
      </div>

      {quizzes && quizzes.length > 0 && (
        <div className="space-y-2">
          {quizzes.map((quiz, qIndex) => (
            <div key={quiz.id} className="border border-border rounded-md p-3 space-y-2 bg-muted/20">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground shrink-0">Q{qIndex + 1}</span>
                <div className="flex-1 space-y-2">
                  <Input
                    defaultValue={quiz.question}
                    placeholder="Question text"
                    className="text-sm"
                    onBlur={(e) => {
                      if (e.target.value !== quiz.question)
                        updateQuizMutation.mutate({ id: quiz.id, question: e.target.value });
                    }}
                  />
                  <Input
                    defaultValue={quiz.question_so || ""}
                    placeholder="Question (Somali)"
                    className="text-sm"
                    onBlur={(e) => {
                      if (e.target.value !== (quiz.question_so || ""))
                        updateQuizMutation.mutate({ id: quiz.id, question_so: e.target.value || null });
                    }}
                  />
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button type="button" variant="ghost" size="icon" className="h-6 w-6 text-destructive shrink-0">
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Question?</AlertDialogTitle>
                      <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => deleteQuizMutation.mutate(quiz.id)}
                        className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>

              {/* Options */}
              <div className="space-y-1.5 pl-6">
                <Label className="text-xs text-muted-foreground">Options (mark correct answer)</Label>
                {quiz.options.map((option, oIndex) => (
                  <div key={oIndex} className="flex items-center gap-2">
                    <button
                      type="button"
                      className={`shrink-0 h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        quiz.correct_answer_index === oIndex
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-muted-foreground/30 hover:border-primary/50"
                      }`}
                      onClick={() => updateQuizMutation.mutate({ id: quiz.id, correct_answer_index: oIndex })}
                    >
                      {quiz.correct_answer_index === oIndex && <Check className="h-3 w-3" />}
                    </button>
                    <Input
                      defaultValue={option}
                      className="text-xs h-7 flex-1"
                      onBlur={(e) => {
                        if (e.target.value !== option)
                          handleOptionChange(quiz, oIndex, e.target.value);
                      }}
                    />
                    <Input
                      defaultValue={quiz.options_so[oIndex] || ""}
                      placeholder="Somali"
                      className="text-xs h-7 flex-1"
                      onBlur={(e) => {
                        if (e.target.value !== (quiz.options_so[oIndex] || ""))
                          handleOptionChange(quiz, oIndex, e.target.value, true);
                      }}
                    />
                    {quiz.options.length > 2 && (
                      <Button type="button" variant="ghost" size="icon" className="h-6 w-6 shrink-0"
                        onClick={() => removeOption(quiz, oIndex)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button type="button" variant="ghost" size="sm" className="h-6 text-xs"
                  onClick={() => addOption(quiz)}>
                  <Plus className="h-3 w-3 mr-1" /> Add Option
                </Button>
              </div>

              {/* Explanation */}
              <div className="pl-6 space-y-1">
                <Label className="text-xs text-muted-foreground">Explanation (optional)</Label>
                <Input
                  defaultValue={quiz.explanation || ""}
                  placeholder="Why this is the correct answer..."
                  className="text-xs h-7"
                  onBlur={(e) => {
                    if (e.target.value !== (quiz.explanation || ""))
                      updateQuizMutation.mutate({ id: quiz.id, explanation: e.target.value || null });
                  }}
                />
                <Input
                  defaultValue={quiz.explanation_so || ""}
                  placeholder="Explanation (Somali)"
                  className="text-xs h-7"
                  onBlur={(e) => {
                    if (e.target.value !== (quiz.explanation_so || ""))
                      updateQuizMutation.mutate({ id: quiz.id, explanation_so: e.target.value || null });
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
