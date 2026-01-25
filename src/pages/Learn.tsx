import { useState } from "react";
import { Link } from "react-router-dom";
import { 
  Play, 
  Clock, 
  CheckCircle2, 
  ChevronRight,
  BookOpen,
  Users,
  Award,
  Filter
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const categories = ["All", "Voting Rights", "Electoral Process", "Civic Duty", "Constitution"];

const courses = [
  {
    id: "1",
    title: "Understanding Your Voting Rights",
    description: "Learn about your fundamental rights as a voter and how to exercise them effectively.",
    category: "Voting Rights",
    duration: "25 min",
    lessons: 5,
    progress: 60,
    thumbnail: "voting-rights",
    featured: true,
  },
  {
    id: "2",
    title: "The Electoral Process Explained",
    description: "A comprehensive guide to how elections work from start to finish.",
    category: "Electoral Process",
    duration: "40 min",
    lessons: 8,
    progress: 0,
    thumbnail: "electoral-process",
    featured: true,
  },
  {
    id: "3",
    title: "Civic Responsibilities of Citizens",
    description: "Understand your duties as a citizen beyond voting.",
    category: "Civic Duty",
    duration: "30 min",
    lessons: 6,
    progress: 100,
    thumbnail: "civic-duty",
    featured: false,
  },
  {
    id: "4",
    title: "Know Your Constitution",
    description: "Essential constitutional knowledge every citizen should have.",
    category: "Constitution",
    duration: "45 min",
    lessons: 10,
    progress: 30,
    thumbnail: "constitution",
    featured: false,
  },
  {
    id: "5",
    title: "How to Register to Vote",
    description: "Step-by-step guide to voter registration process.",
    category: "Voting Rights",
    duration: "15 min",
    lessons: 3,
    progress: 0,
    thumbnail: "registration",
    featured: false,
  },
  {
    id: "6",
    title: "Understanding Election Day Procedures",
    description: "What to expect when you go to vote on election day.",
    category: "Electoral Process",
    duration: "20 min",
    lessons: 4,
    progress: 0,
    thumbnail: "election-day",
    featured: false,
  },
];

const stats = [
  { icon: BookOpen, label: "Total Courses", value: "12" },
  { icon: Users, label: "Learners", value: "125K+" },
  { icon: Award, label: "Completed", value: "3" },
];

export default function Learn() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredCourses = selectedCategory === "All" 
    ? courses 
    : courses.filter(course => course.category === selectedCategory);

  return (
    <Layout>
      {/* Hero */}
      <section className="gradient-hero text-primary-foreground py-12 lg:py-16">
        <div className="container-app">
          <h1 className="text-3xl lg:text-4xl font-bold">Civic Education</h1>
          <p className="mt-2 text-primary-foreground/80 max-w-2xl">
            Build your knowledge of democracy, elections, and your rights as a citizen through interactive courses.
          </p>
          
          {/* Stats */}
          <div className="mt-8 grid grid-cols-3 gap-4 max-w-md">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="inline-flex items-center justify-center h-10 w-10 rounded-lg bg-primary-foreground/10 mb-2">
                  <stat.icon className="h-5 w-5" />
                </div>
                <div className="text-xl font-bold">{stat.value}</div>
                <div className="text-xs text-primary-foreground/70">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="border-b border-border bg-card sticky top-16 z-40">
        <div className="container-app py-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                  selectedCategory === category
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Course Grid */}
      <section className="container-app py-8 lg:py-12">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <Link
              key={course.id}
              to={`/learn/${course.id}`}
              className="card-elevated overflow-hidden group"
            >
              {/* Thumbnail */}
              <div className="aspect-video bg-gradient-to-br from-primary/20 to-secondary/20 relative flex items-center justify-center">
                <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Play className="h-8 w-8 text-primary" />
                </div>
                {course.progress === 100 && (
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
                <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{course.description}</p>
                
                {/* Meta */}
                <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {course.duration}
                  </span>
                  <span>{course.lessons} lessons</span>
                </div>

                {/* Progress */}
                {course.progress > 0 && course.progress < 100 && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium text-foreground">{course.progress}%</span>
                    </div>
                    <Progress value={course.progress} className="h-1.5" />
                  </div>
                )}

                {/* CTA */}
                <div className="mt-4 flex items-center text-sm font-medium text-primary group-hover:gap-2 transition-all">
                  {course.progress === 0 ? "Start Course" : course.progress === 100 ? "Review Course" : "Continue Learning"}
                  <ChevronRight className="h-4 w-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </Layout>
  );
}
