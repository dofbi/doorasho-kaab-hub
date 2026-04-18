import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  ArrowLeft, Clock, BookOpen, Play, Video, Headphones, Loader2,
  ChevronLeft, ChevronRight, CheckCircle2, List as ListIcon,
  HelpCircle, ChevronDown, Lock, Circle,
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { sanitizeHtml } from "@/lib/sanitize";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { CourseCompletionDialog } from "@/components/course/CourseCompletionDialog";

interface Lesson {
  id: string;
  course_id: string;
  lesson_number: number;
  title: string;
  title_so: string | null;
  description: string | null;
  description_so: string | null;
  content: string | null;
  content_so: string | null;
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

interface Chapter {
  id: string;
  lesson_id: string;
  title: string;
  title_so: string | null;
  content: string | null;
  content_so: string | null;
  sort_order: number;
}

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

function QuizSection({ quizzes, language }: { quizzes: Quiz[]; language: string }) {
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [showResults, setShowResults] = useState<Record<string, boolean>>({});

  const handleAnswer = (quizId: string, optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [quizId]: optionIndex }));
    setShowResults((prev) => ({ ...prev, [quizId]: true }));
  };

  if (!quizzes.length) return null;

  return (
    <div className="mt-4 space-y-3">
      <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <HelpCircle className="h-4 w-4 text-primary" />
        {language === "so" ? "Su'aalaha Tababarka" : "Practice Questions"}
      </h4>
      {quizzes.map((quiz, qIdx) => {
        const questionText = language === "so" && quiz.question_so ? quiz.question_so : quiz.question;
        const opts = language === "so" && quiz.options_so?.length ? quiz.options_so : quiz.options;
        const explanation = language === "so" && quiz.explanation_so ? quiz.explanation_so : quiz.explanation;
        const selected = answers[quiz.id];
        const revealed = showResults[quiz.id];

        return (
          <div key={quiz.id} className="bg-muted/50 rounded-lg p-4 space-y-3">
            <p className="font-medium text-sm text-foreground">
              {qIdx + 1}. {questionText}
            </p>
            <div className="space-y-2">
              {opts.map((opt, oIdx) => {
                const isCorrect = oIdx === quiz.correct_answer_index;
                const isSelected = selected === oIdx;
                return (
                  <button
                    key={oIdx}
                    type="button"
                    disabled={revealed}
                    onClick={() => handleAnswer(quiz.id, oIdx)}
                    className={cn(
                      "w-full text-left p-3 rounded-md border text-sm transition-colors flex items-center gap-3",
                      revealed && isCorrect
                        ? "border-green-500 bg-green-50 dark:bg-green-950/30"
                        : revealed && isSelected && !isCorrect
                        ? "border-red-500 bg-red-50 dark:bg-red-950/30"
                        : isSelected
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50 hover:bg-muted"
                    )}
                  >
                    <span className={cn(
                      "shrink-0 h-6 w-6 rounded-full border-2 flex items-center justify-center text-xs font-medium",
                      revealed && isCorrect ? "border-green-500 bg-green-500 text-white"
                        : revealed && isSelected ? "border-red-500 bg-red-500 text-white"
                        : isSelected ? "border-primary bg-primary text-primary-foreground"
                        : "border-muted-foreground/30"
                    )}>
                      {String.fromCharCode(65 + oIdx)}
                    </span>
                    <span>{opt || `Option ${oIdx + 1}`}</span>
                    {revealed && isCorrect && <CheckCircle2 className="h-4 w-4 text-green-500 ml-auto" />}
                  </button>
                );
              })}
            </div>
            {revealed && explanation && (
              <div className="text-xs text-muted-foreground bg-card rounded-md p-3 border border-border">
                <strong>{language === "so" ? "Sharaxaad:" : "Explanation:"}</strong> {explanation}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function CourseDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [showLessonList, setShowLessonList] = useState(false);
  const [activeView, setActiveView] = useState<"overview" | "lessons">("overview");
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: course, isLoading: courseLoading, error: courseError } = useQuery({
    queryKey: ["public-course", slug],
    queryFn: async () => {
      let { data, error } = await supabase
        .from("content_items")
        .select("*")
        .eq("slug", slug!)
        .eq("content_type", "course")
        .eq("is_published", true)
        .maybeSingle();
      
      if (!data && !error) {
        ({ data, error } = await supabase
          .from("content_items")
          .select("*")
          .eq("id", slug!)
          .eq("content_type", "course")
          .eq("is_published", true)
          .maybeSingle());
      }

      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });

  const { data: lessons, isLoading: lessonsLoading } = useQuery({
    queryKey: ["public-course-lessons", course?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("course_lessons")
        .select("*")
        .eq("course_id", course!.id)
        .eq("is_published", true)
        .order("lesson_number", { ascending: true });
      
      if (error) throw error;
      return data as Lesson[];
    },
    enabled: !!course?.id,
  });

  // Fetch chapters for all lessons
  const lessonIds = lessons?.map((l) => l.id) || [];
  const { data: allChapters } = useQuery({
    queryKey: ["public-lesson-chapters", lessonIds],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lesson_chapters")
        .select("*")
        .in("lesson_id", lessonIds)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data as Chapter[];
    },
    enabled: lessonIds.length > 0,
  });

  // Fetch quizzes for all chapters
  const chapterIds = allChapters?.map((c) => c.id) || [];
  const { data: allQuizzes } = useQuery({
    queryKey: ["public-chapter-quizzes", chapterIds],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chapter_quizzes")
        .select("*")
        .in("chapter_id", chapterIds)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data || []).map((q: any) => ({
        ...q,
        options: Array.isArray(q.options) ? q.options : [],
        options_so: Array.isArray(q.options_so) ? q.options_so : [],
      })) as Quiz[];
    },
    enabled: chapterIds.length > 0,
  });

  const getChaptersForLesson = (lessonId: string) =>
    allChapters?.filter((c) => c.lesson_id === lessonId) || [];

  const getQuizzesForChapter = (chapterId: string) =>
    allQuizzes?.filter((q) => q.chapter_id === chapterId) || [];

  // Per-user chapter completion progress (DB) — only when signed in
  const { data: progress } = useQuery({
    queryKey: ["lesson-chapter-progress", user?.id, course?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lesson_chapter_progress")
        .select("chapter_id, lesson_id")
        .eq("user_id", user!.id)
        .eq("course_id", course!.id);
      if (error) throw error;
      return data as Array<{ chapter_id: string; lesson_id: string }>;
    },
    enabled: !!user?.id && !!course?.id,
  });

  // localStorage progress (works for everyone, especially guests)
  const localProgressKey = course?.id ? `course-progress-${course.id}` : null;
  const [localCompletedIds, setLocalCompletedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!localProgressKey || typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(localProgressKey);
      const arr = raw ? (JSON.parse(raw) as string[]) : [];
      setLocalCompletedIds(new Set(arr));
    } catch {
      setLocalCompletedIds(new Set());
    }
  }, [localProgressKey]);

  const persistLocal = (next: Set<string>) => {
    setLocalCompletedIds(new Set(next));
    if (localProgressKey && typeof window !== "undefined") {
      localStorage.setItem(localProgressKey, JSON.stringify(Array.from(next)));
    }
  };

  // Merge DB + localStorage
  const completedChapterIds = new Set<string>([
    ...(progress?.map((p) => p.chapter_id) ?? []),
    ...localCompletedIds,
  ]);

  // Course completion detection
  const [completionOpen, setCompletionOpen] = useState(false);
  const totalChapters = allChapters?.length ?? 0;
  const completedCount = completedChapterIds.size;
  const isCourseComplete = totalChapters > 0 && completedCount >= totalChapters;
  const completionStorageKey = course?.id
    ? `course-completed-${course.id}-${user?.id ?? "guest"}`
    : null;

  useEffect(() => {
    if (!isCourseComplete || !completionStorageKey) return;
    if (typeof window === "undefined") return;
    const alreadyShown = localStorage.getItem(completionStorageKey);
    if (!alreadyShown) {
      setCompletionOpen(true);
      localStorage.setItem(completionStorageKey, new Date().toISOString());
    }
  }, [isCourseComplete, completionStorageKey]);

  const markChapterMutation = useMutation({
    mutationFn: async ({ chapterId, lessonId, completed }: { chapterId: string; lessonId: string; completed: boolean }) => {
      // Always update localStorage (optimistic, works without auth)
      const next = new Set(localCompletedIds);
      if (completed) next.add(chapterId);
      else next.delete(chapterId);
      persistLocal(next);

      // If signed in, also persist to DB for cross-device sync
      if (user?.id && course?.id) {
        if (completed) {
          const { error } = await supabase
            .from("lesson_chapter_progress")
            .insert({ user_id: user.id, chapter_id: chapterId, lesson_id: lessonId, course_id: course.id });
          if (error && error.code !== "23505") throw error;
        } else {
          const { error } = await supabase
            .from("lesson_chapter_progress")
            .delete()
            .eq("user_id", user.id)
            .eq("chapter_id", chapterId);
          if (error) throw error;
        }
      }
    },
    onSuccess: () => {
      if (user?.id) {
        queryClient.invalidateQueries({ queryKey: ["lesson-chapter-progress", user.id, course?.id] });
      }
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const getMetadata = () => {
    if (!course) return null;
    const metadata = course.metadata as Record<string, string | number | boolean | null> | null;
    return {
      duration: (metadata?.duration as string) || "30 min",
      lessons: (metadata?.lessons as number) || lessons?.length || 0,
      featured: (metadata?.featured as boolean) || false,
      video_url: (metadata?.video_url as string) || null,
      video_size: (metadata?.video_size as string) || null,
      audio_url: (metadata?.audio_url as string) || null,
      audio_size: (metadata?.audio_size as string) || null,
    };
  };

  const meta = getMetadata();
  const currentLesson = lessons?.[currentLessonIndex];
  const hasLessons = lessons && lessons.length > 0;
  const progressPercent = hasLessons ? ((currentLessonIndex + 1) / lessons.length) * 100 : 0;

  const getLessonTitle = (lesson: Lesson) =>
    language === "so" && lesson.title_so ? lesson.title_so : lesson.title;
  const getLessonDesc = (lesson: Lesson) =>
    language === "so" && lesson.description_so ? lesson.description_so : lesson.description;
  const getLessonContent = (lesson: Lesson) =>
    language === "so" && lesson.content_so ? lesson.content_so : lesson.content;
  const getChapterTitle = (chapter: Chapter) =>
    language === "so" && chapter.title_so ? chapter.title_so : chapter.title;
  const getChapterContent = (chapter: Chapter) =>
    language === "so" && chapter.content_so ? chapter.content_so : chapter.content;

  type LockInfo = {
    locked: boolean;
    reason: "date" | "prerequisite" | "auth" | null;
    availableAt: Date | null;
    blockingLesson: Lesson | null;
  };

  const isLessonLocked = (lesson: Lesson): LockInfo => {
    const now = new Date();
    // Admin override — lesson opens regardless of date or sequential prerequisites
    if (lesson.allow_skip_prerequisites) {
      return { locked: false, reason: null, availableAt: null, blockingLesson: null };
    }
    // Date-based lock (drip)
    if (lesson.release_at) {
      const at = new Date(lesson.release_at);
      if (at > now) return { locked: true, reason: "date", availableAt: at, blockingLesson: null };
    }
    if (lesson.drip_days_after != null && lesson.drip_days_after > 0 && course?.published_at) {
      const at = new Date(course.published_at);
      at.setDate(at.getDate() + lesson.drip_days_after);
      if (at > now) return { locked: true, reason: "date", availableAt: at, blockingLesson: null };
    }
    // Sequential prerequisite lock — find prior published lessons that aren't fully complete
    if (lessons) {
      const priorLessons = lessons.filter((l) => l.lesson_number < lesson.lesson_number);
      for (const prev of priorLessons) {
        const chs = allChapters?.filter((c) => c.lesson_id === prev.id) || [];
        if (chs.length === 0) continue; // no chapters means nothing to gate
        if (!user) {
          return { locked: true, reason: "auth", availableAt: null, blockingLesson: prev };
        }
        const allDone = chs.every((c) => completedChapterIds.has(c.id));
        if (!allDone) {
          return { locked: true, reason: "prerequisite", availableAt: null, blockingLesson: prev };
        }
      }
    }
    return { locked: false, reason: null, availableAt: null, blockingLesson: null };
  };

  const formatReleaseDate = (date: Date) =>
    date.toLocaleDateString(language === "so" ? "so-SO" : "en-US", {
      year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    });

  const goToNextLesson = () => {
    if (lessons && currentLessonIndex < lessons.length - 1) {
      setCurrentLessonIndex(currentLessonIndex + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const goToPrevLesson = () => {
    if (currentLessonIndex > 0) {
      setCurrentLessonIndex(currentLessonIndex - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (courseLoading || lessonsLoading) {
    return (
      <Layout>
        <div className="container-app py-12 flex items-center justify-center min-h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  if (courseError || !course) {
    return (
      <Layout>
        <div className="container-app py-12">
          <div className="text-center">
            <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-foreground mb-2">Course Not Found</h1>
            <p className="text-muted-foreground mb-6">
              The course you're looking for doesn't exist or is no longer available.
            </p>
            <Button asChild>
              <Link to="/learn">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Courses
              </Link>
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  const courseTitle = language === "so" && (course.metadata as any)?.title_so
    ? (course.metadata as any).title_so : course.title;

  return (
    <Layout>
      {/* Header */}
      <section className="gradient-hero text-primary-foreground py-6 lg:py-8">
        <div className="container-app">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <Link 
                to="/learn" 
                className="shrink-0 inline-flex items-center justify-center h-9 w-9 rounded-full bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <div className="min-w-0">
                <Badge className="mb-1 bg-primary-foreground/20 text-primary-foreground border-0 text-xs">
                  {course.category}
                </Badge>
                <h1 className="text-xl lg:text-2xl font-bold truncate">{courseTitle}</h1>
              </div>
              {isCourseComplete && (
                <button
                  type="button"
                  onClick={() => setCompletionOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 shrink-0 px-2.5 py-1 rounded-full bg-primary-foreground/15 hover:bg-primary-foreground/25 transition-colors text-xs font-medium"
                  title={t("course.courseCompleted")}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {t("course.courseCompleted")}
                </button>
              )}
            </div>
            
            {hasLessons && (
              <div className="flex items-center gap-2">
                {/* Tab switcher */}
                <div className="hidden sm:flex bg-primary-foreground/10 rounded-lg p-0.5">
                  <button
                    className={cn("px-3 py-1.5 text-xs rounded-md transition-colors",
                      activeView === "overview" ? "bg-primary-foreground/20 text-primary-foreground" : "text-primary-foreground/70 hover:text-primary-foreground"
                    )}
                    onClick={() => setActiveView("overview")}
                  >
                    {language === "so" ? "Dulmar" : "Overview"}
                  </button>
                  <button
                    className={cn("px-3 py-1.5 text-xs rounded-md transition-colors",
                      activeView === "lessons" ? "bg-primary-foreground/20 text-primary-foreground" : "text-primary-foreground/70 hover:text-primary-foreground"
                    )}
                    onClick={() => setActiveView("lessons")}
                  >
                    {language === "so" ? "Casharro" : "Lessons"}
                  </button>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-primary-foreground hover:bg-primary-foreground/10 shrink-0 lg:hidden"
                  onClick={() => setShowLessonList(!showLessonList)}
                >
                  <ListIcon className="h-4 w-4 mr-2" />
                </Button>
              </div>
            )}
          </div>
          
          {/* Progress Bar */}
          {hasLessons && activeView === "lessons" && (
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span>Lesson {currentLessonIndex + 1} of {lessons.length}</span>
                <span>{Math.round(progressPercent)}% Complete</span>
              </div>
              <Progress value={progressPercent} className="h-2 bg-primary-foreground/20" />
            </div>
          )}

          {/* Mobile tab switcher */}
          {hasLessons && (
            <div className="flex sm:hidden mt-3 bg-primary-foreground/10 rounded-lg p-0.5">
              <button
                className={cn("flex-1 px-3 py-1.5 text-xs rounded-md transition-colors",
                  activeView === "overview" ? "bg-primary-foreground/20 text-primary-foreground" : "text-primary-foreground/70"
                )}
                onClick={() => setActiveView("overview")}
              >
                {language === "so" ? "Dulmar" : "Overview"}
              </button>
              <button
                className={cn("flex-1 px-3 py-1.5 text-xs rounded-md transition-colors",
                  activeView === "lessons" ? "bg-primary-foreground/20 text-primary-foreground" : "text-primary-foreground/70"
                )}
                onClick={() => setActiveView("lessons")}
              >
                {language === "so" ? "Casharro" : "Lessons"}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Content */}
      <section className="container-app py-6 lg:py-8">
        {/* OVERVIEW TAB */}
        {(activeView === "overview" || !hasLessons) && (
          <div className="space-y-6 max-w-4xl">
            {/* Course Thumbnail */}
            {course.featured_image && (
              <div className="aspect-video rounded-lg overflow-hidden">
                <img src={course.featured_image} alt={courseTitle} className="w-full h-full object-cover" />
              </div>
            )}

            {/* Course Video */}
            {meta?.video_url && (
              <div className="bg-card rounded-lg border border-border overflow-hidden">
                <div className="p-4 border-b border-border flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Video className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{language === "so" ? "Fiidiyaha Koorsada" : "Course Video"}</h3>
                    {meta.video_size && <p className="text-sm text-muted-foreground">{meta.video_size}</p>}
                  </div>
                </div>
                <div className="aspect-video bg-black">
                  <video src={meta.video_url} controls className="w-full h-full" poster={course.featured_image || undefined} preload="metadata" />
                </div>
              </div>
            )}

            {/* Course Audio */}
            {meta?.audio_url && (
              <div className="bg-card rounded-lg border border-border overflow-hidden">
                <div className="p-4 border-b border-border flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                    <Headphones className="h-5 w-5 text-secondary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{language === "so" ? "Dhageysi" : "Course Audio"}</h3>
                    {meta.audio_size && <p className="text-sm text-muted-foreground">{meta.audio_size}</p>}
                  </div>
                </div>
                <div className="p-4 bg-muted">
                  <audio src={meta.audio_url} controls className="w-full" preload="metadata" />
                </div>
              </div>
            )}

            {/* Course Description */}
            {(() => {
              const courseMeta = course.metadata as any;
              const bodyText = language === "so" && courseMeta?.body_so ? courseMeta.body_so : course.body;
              if (!bodyText) return null;
              return (
                <div className="bg-card rounded-lg border border-border p-6">
                  <h2 className="text-xl font-semibold text-foreground mb-4">
                    {language === "so" ? "Ku Saabsan Koorsadan" : "About This Course"}
                  </h2>
                  <div className="prose prose-sm max-w-none text-foreground">
                    {bodyText.split('\n').map((paragraph: string, index: number) => (
                      <p key={index} className="mb-3 last:mb-0 text-muted-foreground">{paragraph}</p>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Course Info */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h3 className="font-semibold text-foreground mb-4">
                {language === "so" ? "Dulmar Koorsada" : "Course Overview"}
              </h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">{language === "so" ? "Muddada" : "Duration"}</p>
                    <p className="font-medium">{meta?.duration}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <BookOpen className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">{language === "so" ? "Casharro" : "Lessons"}</p>
                    <p className="font-medium">{lessons?.length || meta?.lessons || (language === "so" ? "Soo socda" : "Coming soon")}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Play className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">{language === "so" ? "Nooca" : "Media"}</p>
                    <p className="font-medium">
                      {meta?.video_url && meta?.audio_url ? "Video & Audio" 
                        : meta?.video_url ? "Video" 
                        : meta?.audio_url ? "Audio" : "Text"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Lessons List Preview */}
            {hasLessons && (
              <div className="bg-card rounded-lg border border-border p-6">
                <h3 className="font-semibold text-foreground mb-4">
                  {language === "so" ? "Nuxurka Koorsada" : "Course Content"}
                </h3>
                <Accordion type="multiple" className="space-y-2">
                  {lessons.map((lesson, index) => {
                    const chapters = getChaptersForLesson(lesson.id);
                    const lockInfo = isLessonLocked(lesson);
                    return (
                      <AccordionItem key={lesson.id} value={lesson.id} className="border rounded-lg px-4">
                        <AccordionTrigger className="hover:no-underline py-3">
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "h-7 w-7 rounded-full flex items-center justify-center text-xs font-medium shrink-0",
                              lockInfo.locked ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary"
                            )}>
                              {lockInfo.locked ? <Lock className="h-3.5 w-3.5" /> : lesson.lesson_number}
                            </div>
                            <div className="text-left">
                              <p className="font-medium text-sm">{getLessonTitle(lesson)}</p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                {lesson.duration && <span>{lesson.duration}</span>}
                                {chapters.length > 0 && <span>• {chapters.length} {language === "so" ? "cutubyo" : "chapters"}</span>}
                                {lockInfo.locked && lockInfo.reason === "date" && lockInfo.availableAt && (
                                  <span className="text-amber-600 dark:text-amber-400">
                                    • {language === "so" ? "Furmaya" : "Unlocks"} {formatReleaseDate(lockInfo.availableAt)}
                                  </span>
                                )}
                                {lockInfo.locked && lockInfo.reason === "prerequisite" && lockInfo.blockingLesson && (
                                  <span className="text-amber-600 dark:text-amber-400">
                                    • {language === "so" ? "Dhamaystir" : "Complete"} L{lockInfo.blockingLesson.lesson_number}
                                  </span>
                                )}
                                {lockInfo.locked && lockInfo.reason === "auth" && (
                                  <span className="text-amber-600 dark:text-amber-400">
                                    • {language === "so" ? "Soo gal" : "Sign in"}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          {getLessonDesc(lesson) && (
                            <p className="text-sm text-muted-foreground mb-3">{getLessonDesc(lesson)}</p>
                          )}
                          {chapters.length > 0 && !lockInfo.locked && (
                            <div className="space-y-1">
                              {chapters.map((ch, chIdx) => (
                                <div key={ch.id} className="flex items-center gap-2 text-sm py-1.5 px-3 rounded-md bg-muted/50">
                                  <span className="text-xs text-muted-foreground font-medium">Ch. {chIdx + 1}</span>
                                  <span>{getChapterTitle(ch)}</span>
                                </div>
                              ))}
                            </div>
                          )}
                          <Button
                            size="sm"
                            className="mt-3"
                            disabled={lockInfo.locked}
                            onClick={() => { setCurrentLessonIndex(index); setActiveView("lessons"); }}
                          >
                            {lockInfo.locked ? (
                              <><Lock className="h-3.5 w-3.5 mr-2" />{language === "so" ? "Xidhan" : "Locked"}</>
                            ) : (
                              language === "so" ? "Bilow Casharka" : "Start Lesson"
                            )}
                          </Button>
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
              </div>
            )}

            {!hasLessons && (
              <div className="bg-muted rounded-lg p-8 text-center">
                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-foreground mb-2">
                  {language === "so" ? "Casharro Soo Socda" : "Lessons Coming Soon"}
                </h3>
                <p className="text-muted-foreground">
                  {language === "so" ? "Casharrada koorsadan waa la diyaarinayaa." : "Individual lessons for this course are being prepared."}
                </p>
              </div>
            )}
          </div>
        )}

        {/* LESSONS TAB */}
        {activeView === "lessons" && hasLessons && (
          <div className="flex gap-8">
            {/* Lesson Sidebar */}
            <aside className={cn(
              "fixed inset-y-0 left-0 z-50 w-80 bg-card border-r border-border transform transition-transform lg:relative lg:translate-x-0 lg:w-72 lg:shrink-0",
              showLessonList ? "translate-x-0" : "-translate-x-full"
            )}>
              <div className="h-full overflow-y-auto p-4 lg:p-0 lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)]">
                <div className="flex items-center justify-between mb-4 lg:hidden">
                  <h3 className="font-semibold">{language === "so" ? "Casharrada" : "Course Lessons"}</h3>
                  <Button variant="ghost" size="icon" onClick={() => setShowLessonList(false)}>
                    <ChevronLeft className="h-5 w-5" />
                  </Button>
                </div>
                
                <div className="space-y-1">
                  {lessons.map((lesson, index) => {
                    const lockInfo = isLessonLocked(lesson);
                    return (
                      <button
                        key={lesson.id}
                        onClick={() => { if (!lockInfo.locked) { setCurrentLessonIndex(index); setShowLessonList(false); } }}
                        disabled={lockInfo.locked}
                        className={cn(
                          "w-full text-left p-3 rounded-lg transition-colors flex items-start gap-3",
                          lockInfo.locked ? "opacity-60 cursor-not-allowed"
                            : index === currentLessonIndex ? "bg-primary text-primary-foreground"
                            : "hover:bg-muted"
                        )}
                      >
                        <div className={cn(
                          "shrink-0 h-6 w-6 rounded-full flex items-center justify-center text-xs font-medium",
                          lockInfo.locked ? "bg-muted text-muted-foreground"
                            : index === currentLessonIndex ? "bg-primary-foreground text-primary"
                            : index < currentLessonIndex ? "bg-success text-success-foreground"
                            : "bg-muted-foreground/20 text-muted-foreground"
                        )}>
                          {lockInfo.locked ? <Lock className="h-3 w-3" />
                            : index < currentLessonIndex ? <CheckCircle2 className="h-4 w-4" />
                            : lesson.lesson_number}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className={cn("font-medium text-sm truncate", index === currentLessonIndex && !lockInfo.locked ? "" : "text-foreground")}>
                            {getLessonTitle(lesson)}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            {lesson.duration && (
                              <span className={cn("text-xs", index === currentLessonIndex && !lockInfo.locked ? "text-primary-foreground/70" : "text-muted-foreground")}>
                                {lesson.duration}
                              </span>
                            )}
                            {lesson.video_url && <Video className="h-3 w-3 opacity-60" />}
                            {lesson.audio_url && <Headphones className="h-3 w-3 opacity-60" />}
                          </div>
                          {lockInfo.locked && (
                            <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-1">
                              {lockInfo.reason === "date" && lockInfo.availableAt && (
                                <>{language === "so" ? "Furmaya" : "Unlocks"} {formatReleaseDate(lockInfo.availableAt)}</>
                              )}
                              {lockInfo.reason === "prerequisite" && lockInfo.blockingLesson && (
                                <>{language === "so" ? "Dhamaystir casharka" : "Finish lesson"} {lockInfo.blockingLesson.lesson_number}</>
                              )}
                              {lockInfo.reason === "auth" && (
                                <>{language === "so" ? "Soo gal" : "Sign in to continue"}</>
                              )}
                            </p>
                          )}
                          {!lockInfo.locked && (() => {
                            const chs = getChaptersForLesson(lesson.id);
                            const done = chs.filter((c) => completedChapterIds.has(c.id)).length;
                            if (chs.length === 0) return null;
                            return (
                              <p className={cn("text-[10px] mt-1", index === currentLessonIndex ? "text-primary-foreground/70" : "text-muted-foreground")}>
                                {done}/{chs.length} {language === "so" ? "cutubyo la dhammeeyay" : "chapters complete"}
                              </p>
                            );
                          })()}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>

            {/* Overlay for mobile */}
            {showLessonList && (
              <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setShowLessonList(false)} />
            )}

            {/* Main Content */}
            <div className="flex-1 min-w-0">
              {currentLesson && (() => {
                const lockInfo = isLessonLocked(currentLesson);
                if (lockInfo.locked) {
                  const blockingTitle = lockInfo.blockingLesson ? getLessonTitle(lockInfo.blockingLesson) : "";
                  return (
                    <div className="bg-card rounded-lg border border-border p-12 text-center">
                      <div className="h-16 w-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                        <Lock className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <h3 className="text-xl font-semibold text-foreground mb-2">
                        {language === "so" ? "Casharkan Weli Ma Furmin" : "This Lesson Is Locked"}
                      </h3>
                      <p className="text-muted-foreground mb-4">
                        {lockInfo.reason === "date" && lockInfo.availableAt && (
                          <>
                            {language === "so" ? "Casharkan wuxuu furmayaa" : "This lesson will unlock on"}{" "}
                            <span className="font-medium text-foreground">{formatReleaseDate(lockInfo.availableAt)}</span>
                          </>
                        )}
                        {lockInfo.reason === "prerequisite" && (
                          <>
                            {language === "so" ? "Dhamaystir " : "Complete "}
                            <span className="font-medium text-foreground">"{blockingTitle}"</span>
                            {language === "so" ? " si aad u furto casharkan." : " to unlock this lesson."}
                          </>
                        )}
                        {lockInfo.reason === "auth" && (
                          language === "so" ? "Fadlan soo gal si aad u sii wado koorsada." : "Please sign in to continue the course."
                        )}
                      </p>
                      <Button variant="outline" onClick={() => setActiveView("overview")}>
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        {language === "so" ? "Ku noqo Dulmarka" : "Back to Overview"}
                      </Button>
                    </div>
                  );
                }
                return (
                <div className="space-y-6">
                  {/* Lesson Title */}
                  <div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <span>Lesson {currentLesson.lesson_number}</span>
                      {currentLesson.duration && (
                        <>
                          <span>•</span>
                          <Clock className="h-4 w-4" />
                          <span>{currentLesson.duration}</span>
                        </>
                      )}
                    </div>
                    <h2 className="text-2xl lg:text-3xl font-bold text-foreground">
                      {getLessonTitle(currentLesson)}
                    </h2>
                    {getLessonDesc(currentLesson) && (
                      <p className="mt-2 text-muted-foreground">{getLessonDesc(currentLesson)}</p>
                    )}
                  </div>

                  {/* Video Player */}
                  {currentLesson.video_url && (
                    <div className="bg-card rounded-lg border border-border overflow-hidden">
                      <div className="aspect-video bg-black">
                        <video key={currentLesson.id} src={currentLesson.video_url} controls className="w-full h-full" preload="metadata" />
                      </div>
                    </div>
                  )}

                  {/* Audio Player */}
                  {currentLesson.audio_url && (
                    <div className="bg-card rounded-lg border border-border overflow-hidden">
                      <div className="p-4 flex items-center gap-3">
                        <div className="h-12 w-12 rounded-lg bg-secondary/10 flex items-center justify-center shrink-0">
                          <Headphones className="h-6 w-6 text-secondary" />
                        </div>
                        <audio key={currentLesson.id} src={currentLesson.audio_url} controls className="flex-1 min-w-0" preload="metadata" />
                      </div>
                    </div>
                  )}

                  {/* Lesson Content */}
                  {getLessonContent(currentLesson) && (
                    <div className="bg-card rounded-lg border border-border p-6">
                      <div className="prose prose-sm max-w-none text-foreground"
                        dangerouslySetInnerHTML={{ __html: sanitizeHtml(getLessonContent(currentLesson)!) }}
                      />
                    </div>
                  )}

                  {/* Chapters */}
                  {(() => {
                    const chapters = getChaptersForLesson(currentLesson.id);
                    if (!chapters.length) return null;
                    return (
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                          <BookOpen className="h-5 w-5 text-primary" />
                          {language === "so" ? "Cutubyo" : "Chapters"}
                        </h3>
                        <Accordion type="single" collapsible defaultValue={chapters[0]?.id} className="space-y-3">
                          {chapters.map((chapter, chIdx) => {
                            const chContent = getChapterContent(chapter);
                            const chQuizzes = getQuizzesForChapter(chapter.id);
                            return (
                              <AccordionItem key={chapter.id} value={chapter.id} className="border rounded-lg overflow-hidden">
                                <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-muted/50">
                                  <div className="flex items-center gap-3">
                                    <span className={cn(
                                      "shrink-0 h-7 w-7 rounded-full flex items-center justify-center text-xs font-medium",
                                      completedChapterIds.has(chapter.id) ? "bg-green-500 text-white" : "bg-primary/10 text-primary"
                                    )}>
                                      {completedChapterIds.has(chapter.id) ? <CheckCircle2 className="h-4 w-4" /> : chIdx + 1}
                                    </span>
                                    <span className="font-medium text-left">{getChapterTitle(chapter)}</span>
                                  </div>
                                </AccordionTrigger>
                                <AccordionContent className="px-4 pb-4">
                                  {chContent && (
                                    <div className="prose prose-sm max-w-none text-foreground"
                                      dangerouslySetInnerHTML={{ __html: sanitizeHtml(chContent) }}
                                    />
                                  )}
                                  {chQuizzes.length > 0 && (
                                    <QuizSection quizzes={chQuizzes} language={language} />
                                  )}
                                  {user ? (
                                    <div className="mt-4 pt-4 border-t border-border flex justify-end">
                                      <Button
                                        size="sm"
                                        variant={completedChapterIds.has(chapter.id) ? "outline" : "default"}
                                        disabled={markChapterMutation.isPending}
                                        onClick={() => markChapterMutation.mutate({
                                          chapterId: chapter.id,
                                          lessonId: chapter.lesson_id,
                                          completed: !completedChapterIds.has(chapter.id),
                                        })}
                                      >
                                        {completedChapterIds.has(chapter.id) ? (
                                          <><CheckCircle2 className="h-4 w-4 mr-2" />{language === "so" ? "La dhammeeyay" : "Completed"}</>
                                        ) : (
                                          <><Circle className="h-4 w-4 mr-2" />{language === "so" ? "Calaamadi sida la dhammeeyay" : "Mark as complete"}</>
                                        )}
                                      </Button>
                                    </div>
                                  ) : (
                                    <div className="mt-4 pt-4 border-t border-border text-xs text-muted-foreground text-center">
                                      {language === "so" ? "Soo gal si aad u xafidato horumarka." : "Sign in to track your progress."}
                                    </div>
                                  )}
                                </AccordionContent>
                              </AccordionItem>
                            );
                          })}
                        </Accordion>
                      </div>
                    );
                  })()}

                  {/* No content message */}
                  {!currentLesson.video_url && !currentLesson.audio_url && !getLessonContent(currentLesson) && getChaptersForLesson(currentLesson.id).length === 0 && (
                    <div className="bg-muted rounded-lg p-8 text-center">
                      <Play className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="font-semibold text-foreground mb-2">
                        {language === "so" ? "Nuxurka Casharka Soo Socda" : "Lesson Content Coming Soon"}
                      </h3>
                      <p className="text-muted-foreground">
                        {language === "so" ? "Agabka casharkani waa la diyaarinayaa." : "Materials for this lesson are being prepared."}
                      </p>
                    </div>
                  )}

                  {/* Navigation */}
                  <div className="flex items-center justify-between pt-6 border-t border-border">
                    <Button variant="outline" onClick={goToPrevLesson} disabled={currentLessonIndex === 0}>
                      <ChevronLeft className="h-4 w-4 mr-2" />
                      {language === "so" ? "Ka Hore" : "Previous"}
                    </Button>
                    
                    {currentLessonIndex < lessons.length - 1 ? (
                      <Button onClick={goToNextLesson}>
                        {language === "so" ? "Casharka Xiga" : "Next Lesson"}
                        <ChevronRight className="h-4 w-4 ml-2" />
                      </Button>
                    ) : (
                      <Button asChild variant="success">
                        <Link to="/learn">
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          {language === "so" ? "Dhammaystir Koorsada" : "Complete Course"}
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
                );
              })()}
            </div>
          </div>
        )}
      </section>
      <CourseCompletionDialog open={completionOpen} onOpenChange={setCompletionOpen} />
    </Layout>
  );
}
