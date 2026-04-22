import {
  Calendar,
  Facebook,
  Globe,
  Instagram,
  Linkedin,
  MapPin,
  Twitter,
  User,
} from "lucide-react";
import {
  useAmbassadorsPageSettings,
} from "@/hooks/useSiteSettings";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";

export type AmbassadorLike = {
  id: string;
  full_name: string;
  city?: string | null;
  region?: string | null;
  photo_url?: string | null;
  motivation?: string | null;
  experience?: string | null;
  occupation?: string | null;
  education?: string | null;
  status?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  custom_data?: Record<string, any> | null;
};

const PUBLIC_GENDER_KEYS = ["gender", "sex"];
const PUBLIC_BIO_KEYS = ["brief_experience_description", "briefExperienceDescription", "experience", "bio", "short_bio", "shortBio", "description", "about", "about_me", "motivation"];
const PUBLIC_SOCIAL_KEYS = ["social_media", "socials", "social_links", "facebook", "twitter", "x", "instagram", "linkedin"];

function isPresent(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "object") return Object.keys(value as Record<string, unknown>).length > 0;
  return true;
}

function getCustomValue(app: AmbassadorLike, keys: string[]): unknown {
  for (const key of keys) {
    const value = app.custom_data?.[key];
    if (isPresent(value)) return value;
  }
  return undefined;
}

function getLocationLabel(app: AmbassadorLike, lang: string): string {
  const location = [app.city, app.region].filter(Boolean).join(", ");
  return location || (lang === "so" ? "Soomaaliya" : "Somalia");
}

function formatJoinedDate(dateString: string | null | undefined, lang: string): string {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(lang === "so" ? "so-SO" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatGender(value: unknown, lang: string): string {
  if (!isPresent(value)) return "—";
  const normalized = String(value).trim().toLowerCase();
  if (normalized === "male") return lang === "so" ? "Lab" : "Male";
  if (normalized === "female") return lang === "so" ? "Dheddig" : "Female";
  return String(value);
}

function getStatusConfig(status: string | null | undefined, lang: string) {
  const normalized = (status ?? "").trim().toLowerCase();
  if (normalized.includes("alumni")) {
    return {
      label: lang === "so" ? "Qalinjabiyey" : "Alumni",
      variant: "outline" as const,
    };
  }
  if (normalized.includes("training")) {
    return {
      label: lang === "so" ? "Tababar" : "Training",
      variant: "secondary" as const,
    };
  }
  return {
    label: lang === "so" ? "Firfircoon" : "Active",
    variant: "default" as const,
  };
}

function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function detectPlatform(value: string): "facebook" | "twitter" | "instagram" | "linkedin" | "website" {
  const lower = value.toLowerCase();
  if (lower.includes("facebook")) return "facebook";
  if (lower.includes("twitter") || lower.includes("x.com")) return "twitter";
  if (lower.includes("instagram")) return "instagram";
  if (lower.includes("linkedin")) return "linkedin";
  return "website";
}

function parseSocialLinks(app: AmbassadorLike) {
  const links: Array<{ platform: "facebook" | "twitter" | "instagram" | "linkedin" | "website"; url: string }> = [];
  const pushLink = (value: unknown, platformHint?: string) => {
    if (!isPresent(value)) return;
    if (Array.isArray(value)) {
      value.forEach((entry) => pushLink(entry, platformHint));
      return;
    }
    if (typeof value === "object") {
      Object.entries(value as Record<string, unknown>).forEach(([key, entry]) => pushLink(entry, key));
      return;
    }
    const raw = String(value)
      .split(/[\n,]+/)
      .map((item) => item.trim())
      .filter(Boolean);
    raw.forEach((item) => {
      const url = normalizeUrl(item);
      if (!url) return;
      const platform = platformHint
        ? detectPlatform(platformHint)
        : detectPlatform(item);
      if (!links.some((link) => link.url === url)) {
        links.push({ platform, url });
      }
    });
  };

  pushLink(getCustomValue(app, PUBLIC_SOCIAL_KEYS));
  PUBLIC_SOCIAL_KEYS.forEach((key) => pushLink(app.custom_data?.[key], key));
  return links;
}

interface Props {
  ambassador: AmbassadorLike;
}

/**
 * Renders ambassador detail fields based on the admin-configured application form,
 * respecting custom fields, drag-to-reorder ordering, and bilingual labels.
 * Used in the public ambassador detail modals.
 */
export function AmbassadorDetailFields({ ambassador }: Props) {
  const { language } = useLanguage();
  const isSo = language === "so";
  const t = (en: string, so: string) => (isSo ? so || en : en);
  useAmbassadorsPageSettings();

  const location = getLocationLabel(ambassador, language);
  const joinedDate = formatJoinedDate(ambassador.reviewed_at || ambassador.created_at, language);
  const gender = formatGender(getCustomValue(ambassador, PUBLIC_GENDER_KEYS), language);
  const bio = getCustomValue(ambassador, PUBLIC_BIO_KEYS) ?? ambassador.experience ?? ambassador.motivation;
  const socialLinks = parseSocialLinks(ambassador);
  const status = getStatusConfig(ambassador.status, language);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Tile icon={MapPin} label={t("Location", "Goobta")} value={location} />
        <Tile icon={Calendar} label={t("Joined", "Ku biiray")} value={joinedDate} />
        {gender !== "—" && <Tile icon={User} label={t("Gender", "Jinsi")} value={gender} />}
        <div className="flex items-center gap-2 rounded-lg bg-muted/40 p-3">
          <User className="h-4 w-4 shrink-0 text-primary" />
          <div className="min-w-0 text-sm">
            <div className="text-xs text-muted-foreground">{t("Status", "Xaaladda")}</div>
            <Badge variant={status.variant} className="mt-1 w-fit">
              {status.label}
            </Badge>
          </div>
        </div>
      </div>

      {isPresent(bio) && (
        <div className="space-y-2 border-t border-border/60 pt-4">
          <h3 className="text-sm font-semibold">{t("Bio", "Taariikh kooban")}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
            {String(bio)}
          </p>
        </div>
      )}

      {socialLinks.length > 0 && (
        <div className="space-y-2 border-t border-border/60 pt-4">
          <h3 className="text-sm font-semibold">{t("Social Media", "Baraha bulshada")}</h3>
          <div className="flex flex-wrap gap-2">
            {socialLinks.map((link) => {
              const Icon =
                link.platform === "facebook"
                  ? Facebook
                  : link.platform === "twitter"
                    ? Twitter
                    : link.platform === "instagram"
                      ? Instagram
                      : link.platform === "linkedin"
                        ? Linkedin
                        : Globe;

              const label =
                link.platform === "facebook"
                  ? "Facebook"
                  : link.platform === "twitter"
                    ? "X"
                    : link.platform === "instagram"
                      ? "Instagram"
                      : link.platform === "linkedin"
                        ? "LinkedIn"
                        : t("Website", "Websaydh");

              return (
                <a
                  key={`${link.platform}-${link.url}`}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
                >
                  <Icon className="h-4 w-4 text-primary" />
                  <span>{label}</span>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function Tile({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 p-2.5 rounded-lg bg-muted/40">
      <Icon className="h-4 w-4 text-primary shrink-0" />
      <div className="text-sm min-w-0">
        <div className="text-muted-foreground text-xs">{label}</div>
        <div className="font-semibold truncate">{value}</div>
      </div>
    </div>
  );
}

function LegacyLayout({
  ambassador,
  t,
}: {
  ambassador: AmbassadorLike;
  t: (en: string, so: string) => string;
}) {
  const status = getStatusConfig(ambassador.status, "en");
  const gender = formatGender(getCustomValue(ambassador, PUBLIC_GENDER_KEYS), "en");
  const bio = getCustomValue(ambassador, PUBLIC_BIO_KEYS) ?? ambassador.experience ?? ambassador.motivation;
  const socialLinks = parseSocialLinks(ambassador);
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Tile icon={MapPin} label={t("Location", "Goobta")} value={getLocationLabel(ambassador, "en")} />
        <Tile
          icon={Calendar}
          label={t("Joined", "Ku biiray")}
          value={formatJoinedDate(ambassador.reviewed_at || ambassador.created_at, "en")}
        />
        {gender !== "—" && <Tile icon={User} label={t("Gender", "Jinsi")} value={gender} />}
        <div className="flex items-center gap-2 rounded-lg bg-muted/40 p-3">
          <User className="h-4 w-4 shrink-0 text-primary" />
          <div className="min-w-0 text-sm">
            <div className="text-xs text-muted-foreground">{t("Status", "Xaaladda")}</div>
            <Badge variant={status.variant} className="mt-1 w-fit">
              {status.label}
            </Badge>
          </div>
        </div>
      </div>

      {isPresent(bio) && (
        <div className="space-y-2 border-t border-border/60 pt-4">
          <h3 className="text-sm font-semibold">{t("Bio", "Taariikh kooban")}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
            {String(bio)}
          </p>
        </div>
      )}

      {socialLinks.length > 0 && (
        <div className="space-y-2 border-t border-border/60 pt-4">
          <h3 className="text-sm font-semibold">{t("Social Media", "Baraha bulshada")}</h3>
          <div className="flex flex-wrap gap-2">
            {socialLinks.map((link) => (
              <a
                key={`${link.platform}-${link.url}`}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
              >
                <Globe className="h-4 w-4 text-primary" />
                <span>{link.platform === "twitter" ? "X" : link.platform === "website" ? t("Website", "Websaydh") : link.platform.charAt(0).toUpperCase() + link.platform.slice(1)}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
