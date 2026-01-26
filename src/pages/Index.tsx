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
import { useLanguage } from "@/contexts/LanguageContext";

export default function Index() {
  const { t } = useLanguage();

  const quickActions = [
    {
      icon: GraduationCap,
      titleKey: "nav.learn",
      descriptionKey: "quickActions.voterEducation.description",
      href: "/learn",
      color: "bg-secondary/10 text-secondary",
    },
    {
      icon: MapPin,
      titleKey: "nav.voterGuide",
      descriptionKey: "voterGuide.pollingStations.description",
      href: "/voter-guide",
      color: "bg-info/10 text-info",
    },
    {
      icon: AlertTriangle,
      titleKey: "quickActions.reportIncident.title",
      descriptionKey: "quickActions.reportIncident.description",
      href: "/report",
      color: "bg-warning/10 text-warning",
    },
    {
      icon: Search,
      titleKey: "quickActions.trackCase.title",
      descriptionKey: "quickActions.trackCase.description",
      href: "/track",
      color: "bg-success/10 text-success",
    },
    {
      icon: Newspaper,
      titleKey: "nav.updates",
      descriptionKey: "updates.subtitle",
      href: "/updates",
      color: "bg-primary/10 text-primary",
    },
    {
      icon: BookOpen,
      titleKey: "nav.resources",
      descriptionKey: "resources.subtitle",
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
    { labelKey: "stats.citizensEducated", value: "4.2M+", icon: Users },
    { labelKey: "learn.title", value: "125K+", icon: GraduationCap },
    { labelKey: "stats.verifiedReports", value: "98%", icon: CheckCircle2 },
    { labelKey: "report.secure", value: "100%", icon: Shield },
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden gradient-hero text-primary-foreground">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-40" />
        <div className="container-app relative py-16 lg:py-24">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl animate-slide-up">
              {t("hero.title1")}
              <br />
              {t("hero.title2")}
              <br />
              <span className="text-secondary">{t("hero.title3")}</span>
            </h1>
            <p className="mt-6 text-lg text-primary-foreground/80 max-w-2xl animate-slide-up" style={{ animationDelay: "0.1s" }}>
              {t("hero.subtitle")}
            </p>
            <div className="mt-8 flex flex-wrap gap-4 animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <Button asChild size="xl" variant="hero-outline">
                <Link to="/learn">
                  {t("hero.startLearning")}
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button asChild size="xl" variant="hero-outline">
                <Link to="/voter-guide">
                  {t("hero.findPollingStation")}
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
              <div key={stat.labelKey} className="text-center">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-primary/10 text-primary mb-3">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-2xl lg:text-3xl font-bold text-foreground">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{t(stat.labelKey)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="container-app py-12 lg:py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl lg:text-3xl font-bold text-foreground">{t("quickActions.title")}</h2>
          <p className="mt-2 text-muted-foreground">{t("quickActions.subtitle")}</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.titleKey}
              to={action.href}
              className="card-elevated p-5 text-center group"
            >
              <div className={`inline-flex items-center justify-center h-12 w-12 rounded-xl ${action.color} mb-3 group-hover:scale-110 transition-transform`}>
                <action.icon className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-foreground">{t(action.titleKey)}</h3>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{t(action.descriptionKey)}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest Updates */}
      <section className="bg-muted/50">
        <div className="container-app py-12 lg:py-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-foreground">{t("updates.title")}</h2>
              <p className="mt-2 text-muted-foreground">{t("updates.subtitle")}</p>
            </div>
            <Button asChild variant="outline">
              <Link to="/updates">{t("common.viewAll")}</Link>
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
          <h2 className="text-2xl lg:text-3xl font-bold mb-4">{t("hero.title1")} {t("hero.title2")} {t("hero.title3")}</h2>
          <p className="text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            {t("hero.subtitle")}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button asChild size="lg" variant="hero-outline">
              <Link to="/report">{t("quickActions.reportIncident.title")}</Link>
            </Button>
            <Button asChild size="lg" variant="hero-outline">
              <Link to="/track">{t("quickActions.trackCase.title")}</Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}
