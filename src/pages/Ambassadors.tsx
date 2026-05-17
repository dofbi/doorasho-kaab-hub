import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import * as Icons from "lucide-react";
import { Sparkles, ArrowRight, Rocket, CheckCircle2, Users, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/shared/HeroSection";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { useAmbassadorsPageSettings } from "@/hooks/useSiteSettings";
import { useLanguage } from "@/contexts/LanguageContext";

const APPLY_ROUTE = "/ambassador-application";
const isInternalApplyLink = (link?: string) => !link || link.trim() === "" || link.trim() === "#apply";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

function getIcon(name: string): LucideIcon {
  const Icon = (Icons as unknown as Record<string, LucideIcon>)[name];
  return Icon || Sparkles;
}

export default function Ambassadors() {
  const { data: settings, isLoading } = useAmbassadorsPageSettings();
  const { language } = useLanguage();
  const isSo = language === "so";
  const t = (en: string, so: string) => (isSo ? so || en : en);

  useDocumentMeta({
    title: settings
      ? `${t(settings.hero.title, settings.hero.title_so)} — DoorashoKaab`
      : "Digital Civic Ambassadors — DoorashoKaab",
    description: settings ? t(settings.hero.description, settings.hero.description_so) : "",
  });

  if (isLoading || !settings) {
    return (
      <Layout>
        <div className="container-app py-24 text-center text-muted-foreground">Loading…</div>
      </Layout>
    );
  }

  const { hero, about, training, tasks, benefits, eligibility, apply, cta } = settings;

  return (
    <Layout>
      {/* Hero */}
      <HeroSection
        hero={{
          title: hero.title,
          title_so: hero.title_so,
          subtitle: hero.subtitle,
          subtitle_so: hero.subtitle_so,
          background_image: hero.background_image,
          overlay_color: hero.overlay_color,
          overlay_opacity: hero.overlay_opacity,
        }}
        className="py-20 lg:py-28"
      >
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          transition={{ duration: 0.6 }}
          className="max-w-3xl"
        >
          {(hero.badge || hero.badge_so) && (
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-1.5 text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" />
              <span>{t(hero.badge, hero.badge_so)}</span>
            </div>
          )}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-5">
            {t(hero.title, hero.title_so)}
          </h1>
          <p className="text-xl md:text-2xl font-medium text-white/90 mb-4">
            {t(hero.subtitle, hero.subtitle_so)}
          </p>
          <p className="text-base md:text-lg text-white/80 mb-8 max-w-2xl">
            {t(hero.description, hero.description_so)}
          </p>
          <div className="flex flex-wrap gap-3">
            {hero.primary_cta_text && (
              <Button asChild size="lg" variant="hero">
                {isInternalApplyLink(hero.primary_cta_link) ? (
                  <Link to={APPLY_ROUTE}>
                    {t(hero.primary_cta_text, hero.primary_cta_text_so)} <ArrowRight className="ml-1" />
                  </Link>
                ) : (
                  <a href={hero.primary_cta_link}>
                    {t(hero.primary_cta_text, hero.primary_cta_text_so)} <ArrowRight className="ml-1" />
                  </a>
                )}
              </Button>
            )}
            {hero.secondary_cta_text && (
              <Button asChild size="lg" variant="hero-outline">
                <a href={hero.secondary_cta_link || "#about"}>
                  {t(hero.secondary_cta_text, hero.secondary_cta_text_so)}
                </a>
              </Button>
            )}
            <Button asChild size="lg" variant="hero-outline">
              <Link to="/ambassadors-archive">
                <Users className="h-4 w-4 mr-1" />
                {t("See Ambassadors", "Arso Dallacyayaasha")}
              </Link>
            </Button>
          </div>
        </motion.div>
      </HeroSection>

      {/* About */}
      <section id="about" className="py-16 lg:py-24">
        <div className="container-app">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeUp}
            transition={{ duration: 0.5 }}
            className="max-w-4xl mx-auto text-center"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6">{t(about.title, about.title_so)}</h2>
            <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-line">
              {t(about.content, about.content_so)}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Training */}
      <section className="py-16 lg:py-24 bg-muted/40">
        <div className="container-app">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t(training.title, training.title_so)}</h2>
            <p className="text-muted-foreground">{t(training.subtitle, training.subtitle_so)}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {training.items.map((item, i) => {
              const Icon = getIcon(item.icon);
              return (
                <motion.div
                  key={i}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                >
                  <Card className="h-full hover:shadow-elevation-3 transition-all duration-300 hover:-translate-y-1 border-border/60">
                    <CardContent className="p-6">
                      <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="font-semibold text-lg mb-2">{t(item.title, item.title_so)}</h3>
                      {item.desc && (
                        <p className="text-sm text-muted-foreground">{t(item.desc, item.desc_so || "")}</p>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tasks */}
      <section className="py-16 lg:py-24">
        <div className="container-app">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t(tasks.title, tasks.title_so)}</h2>
            <p className="text-muted-foreground">{t(tasks.subtitle, tasks.subtitle_so)}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {tasks.items.map((task, i) => {
              const Icon = getIcon(task.icon);
              return (
                <motion.div
                  key={i}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  transition={{ duration: 0.4, delay: i * 0.06 }}
                  className="group flex items-start gap-4 p-5 rounded-xl border border-border/60 bg-card hover:border-primary/40 hover:shadow-elevation-2 transition-all"
                >
                  <div className="h-11 w-11 shrink-0 rounded-lg bg-secondary/15 text-secondary flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="font-medium pt-1.5">{t(task.title, task.title_so)}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 lg:py-24 bg-muted/40">
        <div className="container-app">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t(benefits.title, benefits.title_so)}</h2>
            <p className="text-muted-foreground">{t(benefits.subtitle, benefits.subtitle_so)}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.items.map((b, i) => {
              const Icon = getIcon(b.icon);
              return (
                <motion.div
                  key={i}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  transition={{ duration: 0.4, delay: i * 0.07 }}
                >
                  <Card className="h-full hover:shadow-elevation-3 transition-all duration-300 hover:-translate-y-1 border-border/60 overflow-hidden relative">
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary to-secondary" />
                    <CardContent className="p-6">
                      <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="font-semibold text-lg mb-2">{t(b.title, b.title_so)}</h3>
                      {b.desc && (
                        <p className="text-sm text-muted-foreground">{t(b.desc, b.desc_so || "")}</p>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Eligibility */}
      <section className="py-16 lg:py-24">
        <div className="container-app">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                {t(eligibility.title, eligibility.title_so)}
              </h2>
              <p className="text-muted-foreground mb-6">
                {t(eligibility.subtitle, eligibility.subtitle_so)}
              </p>
            </motion.div>
            <motion.ul
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="space-y-4"
            >
              {eligibility.items.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 p-4 rounded-lg bg-card border border-border/60 hover:border-primary/40 transition-colors"
                >
                  <CheckCircle2 className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                  <span className="font-medium">{t(item.text, item.text_so)}</span>
                </li>
              ))}
            </motion.ul>
          </div>
        </div>
      </section>

      {/* How to Apply */}
      <section className="py-16 lg:py-24 bg-muted/40">
        <div className="container-app">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t(apply.title, apply.title_so)}</h2>
            <p className="text-muted-foreground">{t(apply.subtitle, apply.subtitle_so)}</p>
          </div>
          <div className="relative max-w-4xl mx-auto">
            <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/40 via-secondary/40 to-primary/40 -translate-x-1/2" />
            <div className="space-y-8 md:space-y-12">
              {apply.steps.map((step, i) => {
                const Icon = getIcon(step.icon);
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className={`flex flex-col md:flex-row items-center gap-6 ${
                      i % 2 === 1 ? "md:flex-row-reverse" : ""
                    }`}
                  >
                    <div className="flex-1 w-full">
                      <Card className="hover:shadow-elevation-3 transition-shadow border-border/60">
                        <CardContent className="p-6">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                              <Icon className="h-5 w-5" />
                            </div>
                            <span className="text-sm font-semibold text-primary">
                              {isSo ? "TALLAABO" : "STEP"} {i + 1}
                            </span>
                          </div>
                          <h3 className="text-lg font-bold mb-1">{t(step.title, step.title_so)}</h3>
                          {step.desc && (
                            <p className="text-sm text-muted-foreground">{t(step.desc, step.desc_so || "")}</p>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                    <div className="hidden md:flex h-14 w-14 shrink-0 rounded-full bg-primary text-primary-foreground items-center justify-center text-xl font-bold shadow-elevation-3 z-10">
                      {i + 1}
                    </div>
                    <div className="flex-1 hidden md:block" />
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* CTA + Application Form */}
      <section id="apply" className="py-16 lg:py-24">
        <div className="container-app">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative overflow-hidden rounded-3xl gradient-hero text-white p-8 md:p-12 text-center shadow-elevation-3 mb-10"
          >
            <div
              className="absolute inset-0 pointer-events-none opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.4), transparent 40%), radial-gradient(circle at 80% 80%, rgba(255,255,255,0.3), transparent 40%)",
              }}
            />
            <div className="relative z-10 max-w-3xl mx-auto">
              <div className="inline-flex h-14 w-14 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 items-center justify-center mb-5">
                <Rocket className="h-7 w-7" />
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">{t(cta.title, cta.title_so)}</h2>
              <p className="text-base md:text-lg text-white/90 mb-8">{t(cta.subtitle, cta.subtitle_so)}</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button asChild size="lg" variant="hero">
                  <Link to={APPLY_ROUTE}>
                    {t("Apply Now", "Hadda Codso")} <ArrowRight className="ml-1" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="hero-outline">
                  <Link to="/ambassadors-archive">
                    {t("See Ambassadors", "Arso Dallacyayaasha")} <ArrowRight className="ml-1" />
                  </Link>
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
