import { Link } from "react-router-dom";
import { 
  GraduationCap, 
  MapPin, 
  AlertTriangle, 
  Search, 
  Newspaper, 
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Users,
  Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";

const quickActions = [
  {
    icon: GraduationCap,
    title: "Learn",
    description: "Civic education courses",
    href: "/learn",
    color: "bg-secondary/10 text-secondary",
  },
  {
    icon: MapPin,
    title: "Voter Guide",
    description: "Find polling stations",
    href: "/voter-guide",
    color: "bg-info/10 text-info",
  },
  {
    icon: AlertTriangle,
    title: "Report Incident",
    description: "Submit complaints",
    href: "/report",
    color: "bg-warning/10 text-warning",
  },
  {
    icon: Search,
    title: "Track Case",
    description: "Check case status",
    href: "/track",
    color: "bg-success/10 text-success",
  },
  {
    icon: Newspaper,
    title: "Updates",
    description: "Election news",
    href: "/updates",
    color: "bg-primary/10 text-primary",
  },
  {
    icon: BookOpen,
    title: "Resources",
    description: "Laws & guidelines",
    href: "/resources",
    color: "bg-accent/20 text-accent-foreground",
  },
];

const updates = [
  {
    id: 1,
    title: "Voter Registration Deadline Extended",
    date: "January 23, 2026",
    category: "Registration",
  },
  {
    id: 2,
    title: "New Polling Stations Added in Rural Areas",
    date: "January 22, 2026",
    category: "Polling",
  },
  {
    id: 3,
    title: "Civic Education Workshop Schedule Released",
    date: "January 20, 2026",
    category: "Education",
  },
];

const stats = [
  { label: "Registered Voters", value: "4.2M+", icon: Users },
  { label: "Courses Completed", value: "125K+", icon: GraduationCap },
  { label: "Cases Resolved", value: "98%", icon: CheckCircle2 },
  { label: "Secure Process", value: "100%", icon: Shield },
];

export default function Index() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden gradient-hero text-primary-foreground">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-40" />
        <div className="container-app relative py-16 lg:py-24">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl animate-slide-up">
              Your Voice,
              <br />
              Your Vote,
              <br />
              <span className="text-secondary">Your Future</span>
            </h1>
            <p className="mt-6 text-lg text-primary-foreground/80 max-w-2xl animate-slide-up" style={{ animationDelay: "0.1s" }}>
              Empowering citizens through comprehensive civic education, transparent election processes, and accessible tools for democratic participation.
            </p>
            <div className="mt-8 flex flex-wrap gap-4 animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <Button asChild size="xl" variant="hero-outline">
                <Link to="/learn">
                  Start Learning
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button asChild size="xl" variant="hero-outline">
                <Link to="/voter-guide">
                  Find Polling Station
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-card border-b border-border">
        <div className="container-app py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-primary/10 text-primary mb-3">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-2xl lg:text-3xl font-bold text-foreground">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="container-app py-12 lg:py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl lg:text-3xl font-bold text-foreground">Quick Actions</h2>
          <p className="mt-2 text-muted-foreground">Access all platform features with one click</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.title}
              to={action.href}
              className="card-elevated p-5 text-center group"
            >
              <div className={`inline-flex items-center justify-center h-12 w-12 rounded-xl ${action.color} mb-3 group-hover:scale-110 transition-transform`}>
                <action.icon className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-foreground">{action.title}</h3>
              <p className="text-xs text-muted-foreground mt-1">{action.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest Updates */}
      <section className="bg-muted/50">
        <div className="container-app py-12 lg:py-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-foreground">Latest Updates</h2>
              <p className="mt-2 text-muted-foreground">Stay informed with election news</p>
            </div>
            <Button asChild variant="outline">
              <Link to="/updates">View All</Link>
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {updates.map((update) => (
              <article key={update.id} className="card-elevated p-5">
                <span className="status-chip status-verified text-xs">{update.category}</span>
                <h3 className="mt-3 font-semibold text-foreground line-clamp-2">{update.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{update.date}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container-app py-12 lg:py-16">
        <div className="rounded-2xl gradient-primary p-8 lg:p-12 text-primary-foreground text-center">
          <h2 className="text-2xl lg:text-3xl font-bold mb-4">Ready to Make Your Voice Heard?</h2>
          <p className="text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            Report election incidents, track your cases, and stay updated on the electoral process.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button asChild size="lg" variant="hero-outline">
              <Link to="/report">Report an Incident</Link>
            </Button>
            <Button asChild size="lg" variant="hero-outline">
              <Link to="/track">Track Your Case</Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}
