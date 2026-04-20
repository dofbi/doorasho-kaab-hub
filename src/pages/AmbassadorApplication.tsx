import { motion } from "framer-motion";
import { Layout } from "@/components/layout/Layout";
import { AmbassadorApplicationForm } from "@/components/ambassadors/AmbassadorApplicationForm";
import { useLanguage } from "@/contexts/LanguageContext";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { useAmbassadorsPageSettings } from "@/hooks/useSiteSettings";

export default function AmbassadorApplication() {
  const { language } = useLanguage();
  const isSo = language === "so";
  const t = (en: string, so: string) => (isSo ? so : en);

  const { data: ambassadorsSettings } = useAmbassadorsPageSettings();
  const pageHeader = ambassadorsSettings?.application_form;

  const title =
    (isSo ? pageHeader?.page_title_so : pageHeader?.page_title) ||
    t("Ambassador Application", "Codsiga Safiirka");
  const subtitle =
    (isSo ? pageHeader?.page_subtitle_so : pageHeader?.page_subtitle) ||
    t(
      "Fill out the form below to start your journey.",
      "Buuxi foomka hoose si aad u bilowdo safarkaaga.",
    );

  useDocumentMeta({
    title: `${title} — Doorasho Kaab`,
    description: subtitle,
    type: "website",
  });

  return (
    <Layout>
      <section className="border-b border-border bg-gradient-to-b from-muted/30 to-background">
        <div className="max-w-4xl mx-auto px-4 py-12 md:py-16 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-3xl md:text-5xl font-bold tracking-tight"
          >
            {title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-3 text-base md:text-lg text-muted-foreground"
          >
            {subtitle}
          </motion.p>
        </div>
      </section>

      <main className="max-w-4xl mx-auto px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="rounded-xl border border-border bg-card/50 backdrop-blur-sm p-6 md:p-8 shadow-sm"
        >
          <AmbassadorApplicationForm />
        </motion.div>
      </main>
    </Layout>
  );
}
