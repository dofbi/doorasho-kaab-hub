import { Link } from "react-router-dom";
import { Vote, Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useFooterSettings, useBrandingSettings, useHeaderSettings, type NavLink, type SocialLinks } from "@/hooks/useSiteSettings";
import { sanitizeHtml } from "@/lib/sanitize";

const defaultSocialLinks: SocialLinks = {
  facebook: "",
  twitter: "",
  instagram: "",
  youtube: "",
};
// Default footer links as fallback
const defaultQuickLinks: NavLink[] = [
  { key: "nav.learn", label: "Learn", label_so: "Baro", href: "/learn", visible: true, sort_order: 0 },
  { key: "nav.voterGuide", label: "Voter Guide", label_so: "Hagaha Codkaaga", href: "/voter-guide", visible: true, sort_order: 1 },
  { key: "nav.report", label: "Report", label_so: "Warbixin", href: "/report", visible: true, sort_order: 2 },
  { key: "nav.trackCase", label: "Track Case", label_so: "Raadi Kiiska", href: "/track", visible: true, sort_order: 3 },
];

const defaultResourceLinks: NavLink[] = [
  { key: "nav.resources", label: "Resources", label_so: "Ilaha", href: "/resources", visible: true, sort_order: 0 },
  { key: "nav.updates", label: "Updates", label_so: "Wararka", href: "/updates", visible: true, sort_order: 1 },
];

export function Footer() {
  const { t, language } = useLanguage();
  const { data: footerSettings } = useFooterSettings();
  const { data: brandingSettings } = useBrandingSettings();
  const { data: headerSettings } = useHeaderSettings();

  // Get values from settings or use defaults
  const logoText = brandingSettings?.site_name || "Doorasho Kaab";
  const description = language === "so" 
    ? (footerSettings?.description_so || t("footer.description"))
    : (footerSettings?.description || t("footer.description"));
  const contactPhone = footerSettings?.contact_phone || "+252 123 456 789";
  const contactEmail = footerSettings?.contact_email || "info@doorashokaab.so";
  const contactAddress = footerSettings?.contact_address;
  const socialLinks: SocialLinks = footerSettings?.social_links || defaultSocialLinks;
  const copyrightText = language === "so"
    ? (footerSettings?.copyright_text_so || t("footer.copyright"))
    : (footerSettings?.copyright_text || t("footer.copyright"));
  const copyrightHtml = sanitizeHtml(copyrightText).replace(
    /(©|&copy;)(\ufe0f|&#xfe0f;|&#65039;)?/gi,
    '<span aria-label="Copyright" style="color:#ffffff !important;opacity:1 !important">©</span>'
  );

  // Section titles (editable in admin Site Settings → Footer)
  const pickTitle = (en?: string, so?: string, fallback?: string) => {
    if (language === "so") return so || en || fallback || "";
    return en || fallback || "";
  };
  const titles = footerSettings?.section_titles;
  const quickLinksTitle = pickTitle(titles?.quick_links?.en, titles?.quick_links?.so, t("footer.quickLinks"));
  const resourcesTitle = pickTitle(titles?.resources?.en, titles?.resources?.so, t("footer.resources"));
  const contactTitle = pickTitle(titles?.contact?.en, titles?.contact?.so, t("footer.contactUs"));

  // Get navigation links
  const quickLinks = footerSettings?.quick_links?.filter(link => link.visible)?.sort((a, b) => a.sort_order - b.sort_order) || defaultQuickLinks;
  const resourceLinks = footerSettings?.resource_links?.filter(link => link.visible)?.sort((a, b) => a.sort_order - b.sort_order) || defaultResourceLinks;

  // Get localized label for nav link
  const getNavLabel = (link: NavLink) => {
    // Only use translation key if it looks like a valid i18n key (contains a dot like "nav.learn")
    if (link.key && link.key.includes('.')) {
      const translated = t(link.key);
      if (translated !== link.key) return translated;
    }
    return language === "so" ? (link.label_so || link.label) : link.label;
  };

  // Check if any social links are configured
  const hasSocialLinks = socialLinks.facebook || socialLinks.twitter || socialLinks.instagram || socialLinks.youtube;

  return (
    <footer className="bg-primary text-primary-foreground dark:bg-[#1D6E76] dark:text-[#F7F7F7]">
      <div className="container-app py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:min-h-[280px]">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              {headerSettings?.logo_url ? (
                <img 
                  src={headerSettings.logo_url} 
                  alt={logoText} 
                  width={180}
                  height={40}
                  className="h-10 max-w-[180px] object-contain"
                />
              ) : (
                <>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-foreground/10">
                    <Vote className="h-6 w-6" />
                  </div>
                  <span className="text-xl font-bold">{logoText}</span>
                </>
              )}
            </Link>
            <p className="text-sm text-primary-foreground/70 dark:text-[#F7F7F7]/70 max-w-xs">
              {description}
            </p>
            {hasSocialLinks && (
              <div className="flex gap-3">
                {socialLinks.facebook && (
                  <a 
                    href={socialLinks.facebook} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="p-2 rounded-lg bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                  >
                    <Facebook className="h-5 w-5" aria-hidden="true" />
                  </a>
                )}
                {socialLinks.twitter && (
                  <a 
                    href={socialLinks.twitter} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    aria-label="Twitter"
                    className="p-2 rounded-lg bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                  >
                    <Twitter className="h-5 w-5" aria-hidden="true" />
                  </a>
                )}
                {socialLinks.instagram && (
                  <a 
                    href={socialLinks.instagram} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="p-2 rounded-lg bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                  >
                    <Instagram className="h-5 w-5" aria-hidden="true" />
                  </a>
                )}
                {socialLinks.youtube && (
                  <a 
                    href={socialLinks.youtube} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="p-2 rounded-lg bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                  >
                    <Youtube className="h-5 w-5" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}

          </div>

          {/* Quick Links */}
          <div className="min-h-[200px]">
            <h3 className="text-sm font-semibold uppercase tracking-wider mb-4">{quickLinksTitle}</h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-primary-foreground/70 hover:text-primary-foreground dark:text-[#F7F7F7]/70 dark:hover:text-[#F7F7F7] transition-colors"
                  >
                    {getNavLabel(link)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div className="min-h-[200px]">
            <h3 className="text-sm font-semibold uppercase tracking-wider mb-4">{resourcesTitle}</h3>
            <ul className="space-y-3">
              {resourceLinks.map((link) => (
                <li key={link.key || link.href}>
                  <Link
                    to={`/resources?category=${encodeURIComponent(link.label)}`}
                    className="text-sm text-primary-foreground/70 hover:text-primary-foreground dark:text-[#F7F7F7]/70 dark:hover:text-[#F7F7F7] transition-colors"
                  >
                    {getNavLabel(link)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider mb-4">{contactTitle}</h3>
            <ul className="space-y-3">
              {contactPhone && (
                <li className="flex items-center gap-2 text-sm text-primary-foreground/70 dark:text-[#F7F7F7]/70">
                  <Phone className="h-4 w-4 flex-shrink-0" />
                  <a href={`tel:${contactPhone}`} className="hover:text-primary-foreground dark:hover:text-[#F7F7F7] transition-colors">
                    {contactPhone}
                  </a>
                </li>
              )}
              {contactEmail && (
                <li className="flex items-center gap-2 text-sm text-primary-foreground/70 dark:text-[#F7F7F7]/70">
                  <Mail className="h-4 w-4 flex-shrink-0" />
                  <a href={`mailto:${contactEmail}`} className="hover:text-primary-foreground dark:hover:text-[#F7F7F7] transition-colors">
                    {contactEmail}
                  </a>
                </li>
              )}
              {contactAddress && (
                <li className="flex items-start gap-2 text-sm text-primary-foreground/70 dark:text-[#F7F7F7]/70">
                  <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5" />
                  <span>{contactAddress}</span>
                </li>
              )}
            </ul>
            <div className="mt-6 space-y-2">
              <Link
                to="/privacy-policy"
                className="block text-sm text-primary-foreground/70 hover:text-primary-foreground dark:text-[#F7F7F7]/70 dark:hover:text-[#F7F7F7] transition-colors"
              >
                {t("footer.privacyPolicy")}
              </Link>
              <Link
                to="/terms-of-service"
                className="block text-sm text-primary-foreground/70 hover:text-primary-foreground dark:text-[#F7F7F7]/70 dark:hover:text-[#F7F7F7] transition-colors"
              >
                {t("footer.termsOfService")}
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-primary-foreground/10">
          <div
            className="max-w-none text-center text-sm text-primary-foreground/60 dark:text-[#F7F7F7]/60 [&_a]:underline [&_p]:m-0 [&_img]:!inline-block [&_img]:!h-4 [&_img]:!w-4 [&_img]:!max-w-none [&_img]:!max-h-none [&_img]:!align-text-bottom [&_img]:!mx-[2px]"
            dangerouslySetInnerHTML={{ __html: copyrightHtml }}
          />
        </div>
      </div>
    </footer>
  );
}
