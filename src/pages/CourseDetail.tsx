import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { 
  ArrowLeft, 
  Clock, 
  BookOpen, 
  Play,
  Video,
  Headphones,
  Loader2 
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";

export default function CourseDetail() {
  const { courseId } = useParams<{ courseId: string }>();

  const { data: course, isLoading, error } = useQuery({
    queryKey: ["public-course", courseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_items")
        .select("*")
        .eq("id", courseId!)
        .eq("content_type", "course")
        .eq("is_published", true)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!courseId,
  });

  const getMetadata = () => {
    if (!course) return null;
    const metadata = course.metadata as Record<string, string | number | boolean | null> | null;
    return {
      duration: (metadata?.duration as string) || "30 min",
      lessons: (metadata?.lessons as number) || 5,
      featured: (metadata?.featured as boolean) || false,
      video_url: (metadata?.video_url as string) || null,
      video_size: (metadata?.video_size as string) || null,
      audio_url: (metadata?.audio_url as string) || null,
      audio_size: (metadata?.audio_size as string) || null,
    };
  };

  const meta = getMetadata();

  if (isLoading) {
    return (
      <Layout>
        <div className="container-app py-12 flex items-center justify-center min-h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  if (error || !course) {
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
      {/* Hero Section */}
      <section className="gradient-hero text-primary-foreground py-8 lg:py-12">
        <div className="container-app">
          <Link 
            to="/learn" 
            className="inline-flex items-center gap-2 text-primary-foreground/80 hover:text-primary-foreground mb-4 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Courses
          </Link>
          
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
            {/* Course Info */}
            <div className="flex-1">
              <Badge className="mb-3 bg-primary-foreground/20 text-primary-foreground border-0">
                {course.category}
              </Badge>
              <h1 className="text-3xl lg:text-4xl font-bold mb-4">{course.title}</h1>
              {course.excerpt && (
                <p className="text-lg text-primary-foreground/80 mb-6">{course.excerpt}</p>
              )}
              
              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  <span>{meta?.duration}</span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  <span>{meta?.lessons} lessons</span>
                </div>
                {meta?.video_url && (
                  <div className="flex items-center gap-2">
                    <Video className="h-5 w-5" />
                    <span>Video Included</span>
                  </div>
                )}
                {meta?.audio_url && (
                  <div className="flex items-center gap-2">
                    <Headphones className="h-5 w-5" />
                    <span>Audio Included</span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Course Thumbnail */}
            {course.featured_image && (
              <div className="lg:w-80 shrink-0">
                <div className="aspect-video rounded-lg overflow-hidden shadow-lg">
                  <img 
                    src={course.featured_image} 
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Content Section */}
      <section className="container-app py-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Video Player */}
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

            {/* Audio Player */}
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
            {course.body && (
              <div className="bg-card rounded-lg border border-border p-6">
                <h2 className="text-xl font-semibold text-foreground mb-4">About This Course</h2>
                <div className="prose prose-sm max-w-none text-foreground">
                  {course.body.split('\n').map((paragraph, index) => (
                    <p key={index} className="mb-3 last:mb-0 text-muted-foreground">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* No Media Message */}
            {!meta?.video_url && !meta?.audio_url && (
              <div className="bg-muted rounded-lg p-8 text-center">
                <Play className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-foreground mb-2">Course Content Coming Soon</h3>
                <p className="text-muted-foreground">
                  Video and audio materials for this course are being prepared.
                </p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Course Info Card */}
            <div className="bg-card rounded-lg border border-border p-6 sticky top-24">
              <h3 className="font-semibold text-foreground mb-4">Course Overview</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="font-medium text-foreground">{meta?.duration}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Lessons</span>
                  <span className="font-medium text-foreground">{meta?.lessons}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Category</span>
                  <span className="font-medium text-foreground">{course.category}</span>
                </div>
                {meta?.video_url && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Video</span>
                    <span className="font-medium text-success">Included</span>
                  </div>
                )}
                {meta?.audio_url && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Audio</span>
                    <span className="font-medium text-success">Included</span>
                  </div>
                )}
              </div>

              {/* Tags */}
              {course.tags && course.tags.length > 0 && (
                <div className="mt-6 pt-6 border-t border-border">
                  <h4 className="text-sm font-medium text-foreground mb-3">Topics</h4>
                  <div className="flex flex-wrap gap-2">
                    {course.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
