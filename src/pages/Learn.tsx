import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { 
  Play, 
  Clock, 
  CheckCircle2, 
  ChevronRight,
  BookOpen,
  Users,
  Award,
  Filter,
  Loader2,
  Video,
  Headphones
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Layout } from "@/components/layout/Layout";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLearnPageSettings } from "@/hooks/useSiteSettings";
import { useSystemPageSections, SYSTEM_PAGE_SLUGS } from "@/hooks/useSystemPageSections";
import { SectionRenderer } from "@/components/sections";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  BookOpen,
  Users,
  Award,
};

export default function Learn() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const { t, language } = useLanguage();
  const { data: pageSettings } = useLearnPageSettings();
  const { data: additionalSections = [] } = useSystemPageSections(SYSTEM_PAGE_SLUGS.learn);

  // Get localized text helper
  const getText = (en: string | undefined, so: string | undefined) => {
    return language === "so" && so ? so : en || "";
  };

  const hero = pageSettings?.hero;
  const stats = pageSettings?.stats || [];
  const categories = pageSettings?.categories?.filter(c => c.visible) || [];

  const { data: courses, isLoading } = useQuery({
    queryKey: ["public-courses"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_items")
        .select("*")
        .eq("content_type", "course")
        .eq("is_published", true)
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  const getMetadata = (course: typeof courses extends (infer T)[] | null | undefined ? T : never) => {
    const metadata = course.metadata as Record<string, string | number | boolean | null> | null;
    return {
      duration: (metadata?.duration as string) || "30 min",
      lessons: (metadata?.lessons as number) || 5,
      featured: (metadata?.featured as boolean) || false,
      video_url: (metadata?.video_url as string) || null,
      audio_url: (metadata?.audio_url as string) || null,
      hasVideo: !!(metadata?.video_url),
      hasAudio: !!(metadata?.audio_url),
    };
  };

  const filteredCourses = selectedCategory === "All" 
    ? courses 
    : courses?.filter(course => course.category === selectedCategory);

  const getCourseProgress = (_courseId: string) => 0;

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero text-primary-foreground py-12 lg:py-16">
        <div className="container-app">
          <h1 className="text-3xl lg:text-4xl font-bold">{getText(hero?.title, hero?.title_so) || t("learn.title")}</h1>
          <p className="mt-2 text-primary-foreground/80 max-w-2xl">
            {getText(hero?.subtitle, hero?.subtitle_so) || t("learn.subtitle")}
          </p>
          
          {/* Stats */}
          {stats.length > 0 && (
            <div className="mt-8 grid grid-cols-3 gap-4 max-w-md">
              {stats.map((stat, index) => {
                const IconComponent = iconMap[stat.icon] || BookOpen;
                return (
                  <div key={index} className="text-center">
                    <div className="inline-flex items-center justify-center h-10 w-10 rounded-lg bg-primary-foreground/10 mb-2">
                      <IconComponent className="h-5 w-5" />
                    </div>
                    <div className="text-xl font-bold">{stat.value}</div>
                    <div className="text-xs text-primary-foreground/70">
                      {getText(stat.label, stat.label_so)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Filters */}
      <section className="border-b border-border bg-card sticky top-16 z-40">
        <div className="container-app py-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
            {categories.map((category) => (
              <button
                key={category.key}
                onClick={() => setSelectedCategory(category.key)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                  selectedCategory === category.key
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                {getText(category.label, category.label_so)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Course Grid */}
      <section className="container-app py-8 lg:py-12">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : !filteredCourses || filteredCourses.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium text-foreground">{t("learn.noCoursesFound")}</p>
            <p className="text-muted-foreground mt-1">{t("learn.checkBackSoon")}</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => {
                const meta = getMetadata(course);
                const courseMeta = course.metadata as Record<string, string | number | boolean | null> | null;
                const courseTitle = language === "so" && courseMeta?.title_so ? courseMeta.title_so as string : course.title;
                const courseExcerpt = language === "so" && courseMeta?.excerpt_so ? courseMeta.excerpt_so as string : course.excerpt;
                const progress = getCourseProgress(course.id);

              return (
                <Link
                  key={course.id}
                  to={`/learn/${course.slug || course.id}`}
                  className="card-elevated overflow-hidden group"
                >
                  {/* Thumbnail */}
                  <div className="aspect-video bg-gradient-to-br from-primary/20 to-secondary/20 relative flex items-center justify-center">
                    {course.featured_image ? (
                      <img 
                        src={course.featured_image} 
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Play className="h-8 w-8 text-primary" />
                      </div>
                    )}
                    {/* Media type badges */}
                    <div className="absolute top-3 left-3 flex gap-1.5">
                      {meta.hasVideo && (
                        <Badge className="bg-primary/90 text-primary-foreground border-0 text-xs px-2 py-0.5">
                          <Video className="h-3 w-3 mr-1" />
                          Video
                        </Badge>
                      )}
                      {meta.hasAudio && (
                        <Badge className="bg-secondary/90 text-secondary-foreground border-0 text-xs px-2 py-0.5">
                          <Headphones className="h-3 w-3 mr-1" />
                          Audio
                        </Badge>
                      )}
                    </div>
                    {progress === 100 && (
                      <div className="absolute top-3 right-3 bg-success text-success-foreground px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Completed
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <span className="text-xs font-medium text-secondary">{course.category}</span>
                    <h3 className="mt-1 font-semibold text-foreground line-clamp-2">{course.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{course.excerpt}</p>
                    
                    {/* Meta */}
                    <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {meta.duration}
                      </span>
                      <span>{meta.lessons} {t("learn.lessons")}</span>
                    </div>

                    {/* Progress */}
                    {progress > 0 && progress < 100 && (
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-medium text-foreground">{progress}%</span>
                        </div>
                        <Progress value={progress} className="h-1.5" />
                      </div>
                    )}

                    {/* CTA */}
                    <div className="mt-4 flex items-center text-sm font-medium text-primary group-hover:gap-2 transition-all">
                      {progress === 0 ? t("learn.startCourse") : progress === 100 ? "Review Course" : "Continue Learning"}
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Additional Sections */}
      {additionalSections.map(section => (
        <SectionRenderer key={section.id} section={section} />
      ))}
    </Layout>
  );
}