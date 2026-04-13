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
  Shield,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { useLanguage } from "@/contexts/LanguageContext";
import { useHomePageSettings } from "@/hooks/useSiteSettings";
import { useSystemPageSections, SYSTEM_PAGE_SLUGS } from "@/hooks/useSystemPageSections";
import { SectionRenderer } from "@/components/sections";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  GraduationCap,
  MapPin,
  AlertTriangle,
  Search,
  Newspaper,
  BookOpen,
  CheckCircle2,
  Users,
  Shield,
};

const quickActionLinks: Record<string, string> = {
  learn: "/learn",
  "voter-guide": "/voter-guide",
  report: "/report",
  track: "/track",
  updates: "/updates",
  resources: "/resources",
};

const quickActionColors: Record<string, string> = {
  learn: "bg-secondary/10 text-secondary",
  "voter-guide": "bg-info/10 text-info",
  report: "bg-warning/10 text-warning",
  track: "bg-success/10 text-success",
  updates: "bg-primary/10 text-primary",
  resources: "bg-accent/20 text-accent-foreground",
};

export default function Index() {
  const { language } = useLanguage();
  const { data: pageSettings, isLoading } = useHomePageSettings();
  const { data: additionalSections = [] } = useSystemPageSections(SYSTEM_PAGE_SLUGS.home);

  // Helper to get localized text
  const getText = (en: string | undefined, so: string | undefined) => {
    return language === "so" && so ? so : en || "";
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  const hero = pageSettings?.hero;
  const stats = pageSettings?.stats || [];
  const quickActions = pageSettings?.quick_actions?.filter(a => a.visible) || [];

  return (
    <Layout>
      {/* Hero Section */}
      <section className={`relative overflow-hidden text-primary-foreground ${!hero?.background_image ? 'gradient-hero' : ''}`}>
        {hero?.background_image ? (
          <>
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url(${hero.background_image})` }}
            />
            <div
              className="absolute inset-0"
              style={{
                backgroundColor: hero.overlay_color || '#1a1a2e',
                opacity: hero.overlay_opacity ?? 0.7,
              }}
            />
          </>
        ) : (
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-40" />
        )}
        <div className="container-app relative py-16 lg:py-24">
          <div className="max-w-3xl">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl animate-slide-up">
              {getText(hero?.title, hero?.title_so)}
              <br />
              {getText(hero?.title_line2, hero?.title_line2_so)}
              <br />
              <span className="text-secondary">{getText(hero?.title_line3, hero?.title_line3_so)}</span>
            </h1>
            <p className="mt-6 text-lg text-primary-foreground/80 max-w-2xl animate-slide-up" style={{ animationDelay: "0.1s" }}>
              {getText(hero?.subtitle, hero?.subtitle_so)}
            </p>
            <div className="mt-8 flex flex-wrap gap-4 animate-slide-up" style={{ animationDelay: "0.2s" }}>
              {hero?.cta_buttons?.map((btn, index) => (
                <Button key={index} asChild size="xl" variant="hero-outline">
                  <Link to={btn.link}>
                    {getText(btn.text, btn.text_so)}
                    {index === 0 && <ArrowRight className="h-5 w-5" />}
                  </Link>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      {stats.length > 0 && (
        <section className="bg-card border-b border-border">
          <div className="container-app py-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, index) => {
                const IconComponent = iconMap[stat.icon] || Users;
                return (
                  <div key={index} className="text-center">
                    <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-primary/10 text-primary mb-3">
                      <IconComponent className="h-6 w-6" />
                    </div>
                    <div className="text-2xl lg:text-3xl font-bold text-foreground">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{getText(stat.label, stat.label_so)}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Quick Actions */}
      {quickActions.length > 0 && (
        <section className="container-app py-12 lg:py-16">
          <div className="text-center mb-10">
            <h2 className="text-2xl lg:text-3xl font-bold text-foreground">
              {language === "so" ? "Waxaad Sameyn Kartaa" : "What would you like to do?"}
            </h2>
            <p className="mt-2 text-muted-foreground">
              {language === "so" ? "Dooro mid ka mid ah xulashooyinka hoose" : "Choose from the options below"}
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {quickActions.map((action) => {
              const IconComponent = iconMap[action.icon] || BookOpen;
              return (
                <Link
                  key={action.key}
                  to={quickActionLinks[action.key] || "/"}
                  className="card-elevated p-5 text-center group"
                >
                  <div className={`inline-flex items-center justify-center h-12 w-12 rounded-xl ${quickActionColors[action.key] || "bg-primary/10 text-primary"} mb-3 group-hover:scale-110 transition-transform`}>
                    <IconComponent className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold text-foreground">{getText(action.title, action.title_so)}</h3>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{getText(action.description, action.description_so)}</p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Additional Sections from Page Builder */}
      {additionalSections.map(section => (
        <SectionRenderer key={section.id} section={section} />
      ))}

      {/* CTA Section */}
      <section className="container-app py-12 lg:py-16">
        <div className="rounded-2xl gradient-primary p-8 lg:p-12 text-primary-foreground text-center">
          <h2 className="text-2xl lg:text-3xl font-bold mb-4">
            {getText(hero?.title, hero?.title_so)} {getText(hero?.title_line2, hero?.title_line2_so)} {getText(hero?.title_line3, hero?.title_line3_so)}
          </h2>
          <p className="text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            {getText(hero?.subtitle, hero?.subtitle_so)}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button asChild size="lg" variant="hero-outline">
              <Link to="/report">{language === "so" ? "Soo Warbixin Dhacdada" : "Report Incident"}</Link>
            </Button>
            <Button asChild size="lg" variant="hero-outline">
              <Link to="/track">{language === "so" ? "La Soco Kiiska" : "Track Case"}</Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}