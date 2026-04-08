import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { 
  ArrowLeft, 
  Clock, 
  BookOpen, 
  Play,
  Video,
  Headphones,
  Loader2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  List as ListIcon,
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { sanitizeHtml } from "@/lib/sanitize";
import { useLanguage } from "@/contexts/LanguageContext";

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
}

export default function CourseDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [showLessonList, setShowLessonList] = useState(false);
  const { language } = useLanguage();

  // Fetch course by slug
  const { data: course, isLoading: courseLoading, error: courseError } = useQuery({
    queryKey: ["public-course", slug],
    queryFn: async () => {
      // Try slug first, then fall back to id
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

  // Fetch lessons using the course's actual id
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
                <h1 className="text-xl lg:text-2xl font-bold truncate">
                  {language === "so" && (course.metadata as any)?.title_so ? (course.metadata as any).title_so : course.title}
                </h1>
              </div>
            </div>
            
            {hasLessons && (
              <Button
                variant="ghost"
                size="sm"
                className="text-primary-foreground hover:bg-primary-foreground/10 shrink-0"
                onClick={() => setShowLessonList(!showLessonList)}
              >
                <ListIcon className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Lessons</span>
              </Button>
            )}
          </div>
          
          {/* Progress Bar */}
          {hasLessons && (
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm mb-2">
                <span>Lesson {currentLessonIndex + 1} of {lessons.length}</span>
                <span>{Math.round(progressPercent)}% Complete</span>
              </div>
              <Progress value={progressPercent} className="h-2 bg-primary-foreground/20" />
            </div>
          )}
        </div>
      </section>

      {/* Content */}
      <section className="container-app py-6 lg:py-8">
        <div className="flex gap-8">
          {/* Lesson Sidebar */}
          {hasLessons && (
            <aside className={cn(
              "fixed inset-y-0 left-0 z-50 w-80 bg-card border-r border-border transform transition-transform lg:relative lg:translate-x-0 lg:w-72 lg:shrink-0",
              showLessonList ? "translate-x-0" : "-translate-x-full"
            )}>
              <div className="h-full overflow-y-auto p-4 lg:p-0 lg:sticky lg:top-24 lg:max-h-[calc(100vh-8rem)]">
                <div className="flex items-center justify-between mb-4 lg:hidden">
                  <h3 className="font-semibold">Course Lessons</h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowLessonList(false)}
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </Button>
                </div>
                
                <div className="space-y-1">
                  {lessons.map((lesson, index) => (
                    <button
                      key={lesson.id}
                      onClick={() => {
                        setCurrentLessonIndex(index);
                        setShowLessonList(false);
                      }}
                      className={cn(
                        "w-full text-left p-3 rounded-lg transition-colors flex items-start gap-3",
                        index === currentLessonIndex
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-muted"
                      )}
                    >
                      <div className={cn(
                        "shrink-0 h-6 w-6 rounded-full flex items-center justify-center text-xs font-medium",
                        index === currentLessonIndex
                          ? "bg-primary-foreground text-primary"
                          : index < currentLessonIndex
                          ? "bg-success text-success-foreground"
                          : "bg-muted-foreground/20 text-muted-foreground"
                      )}>
                        {index < currentLessonIndex ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          lesson.lesson_number
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={cn(
                          "font-medium text-sm truncate",
                          index === currentLessonIndex ? "" : "text-foreground"
                        )}>
                          {lesson.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          {lesson.duration && (
                            <span className={cn(
                              "text-xs",
                              index === currentLessonIndex 
                                ? "text-primary-foreground/70" 
                                : "text-muted-foreground"
                            )}>
                              {lesson.duration}
                            </span>
                          )}
                          {lesson.video_url && <Video className="h-3 w-3 opacity-60" />}
                          {lesson.audio_url && <Headphones className="h-3 w-3 opacity-60" />}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          )}

          {/* Overlay for mobile */}
          {showLessonList && (
            <div 
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setShowLessonList(false)}
            />
          )}

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {hasLessons && currentLesson ? (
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
                    {currentLesson.title}
                  </h2>
                  {currentLesson.description && (
                    <p className="mt-2 text-muted-foreground">{currentLesson.description}</p>
                  )}
                </div>

                {/* Video Player */}
                {currentLesson.video_url && (
                  <div className="bg-card rounded-lg border border-border overflow-hidden">
                    <div className="aspect-video bg-black">
                      <video 
                        key={currentLesson.id}
                        src={currentLesson.video_url} 
                        controls 
                        className="w-full h-full"
                        preload="metadata"
                      >
                        Your browser does not support the video tag.
                      </video>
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
                      <audio 
                        key={currentLesson.id}
                        src={currentLesson.audio_url} 
                        controls 
                        className="flex-1 min-w-0"
                        preload="metadata"
                      >
                        Your browser does not support the audio tag.
                      </audio>
                    </div>
                  </div>
                )}

                {/* Lesson Content */}
                {currentLesson.content && (
                  <div className="bg-card rounded-lg border border-border p-6">
                    <div 
                      className="prose prose-sm max-w-none text-foreground"
                      dangerouslySetInnerHTML={{ __html: sanitizeHtml(currentLesson.content) }}
                    />
                  </div>
                )}

                {/* No content message */}
                {!currentLesson.video_url && !currentLesson.audio_url && !currentLesson.content && (
                  <div className="bg-muted rounded-lg p-8 text-center">
                    <Play className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold text-foreground mb-2">Lesson Content Coming Soon</h3>
                    <p className="text-muted-foreground">
                      Materials for this lesson are being prepared.
                    </p>
                  </div>
                )}

                {/* Navigation */}
                <div className="flex items-center justify-between pt-6 border-t border-border">
                  <Button
                    variant="outline"
                    onClick={goToPrevLesson}
                    disabled={currentLessonIndex === 0}
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Previous
                  </Button>
                  
                  {currentLessonIndex < lessons.length - 1 ? (
                    <Button onClick={goToNextLesson}>
                      Next Lesson
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  ) : (
                    <Button asChild variant="success">
                      <Link to="/learn">
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Complete Course
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              /* No lessons - show course overview */
              <div className="space-y-6">
                {/* Course Thumbnail */}
                {course.featured_image && (
                  <div className="aspect-video rounded-lg overflow-hidden">
                    <img 
                      src={course.featured_image} 
                      alt={language === "so" && (course.metadata as any)?.title_so ? (course.metadata as any).title_so : course.title}
                      className="w-full h-full object-cover"
                    />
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
                        <h3 className="font-semibold text-foreground">Course Video</h3>
                        {meta.video_size && (
                          <p className="text-sm text-muted-foreground">{meta.video_size}</p>
                        )}
                      </div>
                    </div>
                    <div className="aspect-video bg-black">
                      <video 
                        src={meta.video_url} 
                        controls 
                        className="w-full h-full"
                        poster={course.featured_image || undefined}
                        preload="metadata"
                      >
                        Your browser does not support the video tag.
                      </video>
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
                        <h3 className="font-semibold text-foreground">Course Audio</h3>
                        {meta.audio_size && (
                          <p className="text-sm text-muted-foreground">{meta.audio_size}</p>
                        )}
                      </div>
                    </div>
                    <div className="p-4 bg-muted">
                      <audio 
                        src={meta.audio_url} 
                        controls 
                        className="w-full"
                        preload="metadata"
                      >
                        Your browser does not support the audio tag.
                      </audio>
                    </div>
                  </div>
                )}

                {/* Course Description */}
                {(() => {
                  const meta = course.metadata as any;
                  const bodyText = language === "so" && meta?.body_so ? meta.body_so : course.body;
                  if (!bodyText) return null;
                  return (
                    <div className="bg-card rounded-lg border border-border p-6">
                      <h2 className="text-xl font-semibold text-foreground mb-4">About This Course</h2>
                      <div className="prose prose-sm max-w-none text-foreground">
                        {bodyText.split('\n').map((paragraph: string, index: number) => (
                          <p key={index} className="mb-3 last:mb-0 text-muted-foreground">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Course Info */}
                <div className="bg-card rounded-lg border border-border p-6">
                  <h3 className="font-semibold text-foreground mb-4">Course Overview</h3>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Duration</p>
                        <p className="font-medium">{meta?.duration}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <BookOpen className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Lessons</p>
                        <p className="font-medium">{meta?.lessons || "Coming soon"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Play className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Media</p>
                        <p className="font-medium">
                          {meta?.video_url && meta?.audio_url 
                            ? "Video & Audio" 
                            : meta?.video_url 
                            ? "Video" 
                            : meta?.audio_url 
                            ? "Audio" 
                            : "Text"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* No lessons message */}
                <div className="bg-muted rounded-lg p-8 text-center">
                  <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="font-semibold text-foreground mb-2">Lessons Coming Soon</h3>
                  <p className="text-muted-foreground">
                    Individual lessons for this course are being prepared.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
