import {
  Mail,
  Phone,
  MapPin,
  Calendar,
  CalendarDays,
  GraduationCap,
  Briefcase,
  Globe,
  Award,
  Hash,
  Type,
  CheckSquare,
  ListChecks,
  CircleDot,
  User,
} from "lucide-react";
import {
  useAmbassadorsPageSettings,
  type ApplicationFormField,
} from "@/hooks/useSiteSettings";
import { useLanguage } from "@/contexts/LanguageContext";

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

const SYSTEM_FIELD_ICONS: Record<string, React.ElementType> = {
  full_name: User,
  email: Mail,
  phone: Phone,
  city: MapPin,
  region: MapPin,
  age: Hash,
  education: GraduationCap,
  occupation: Briefcase,
  availability: CalendarDays,
  social_media: Globe,
  motivation: Type,
  experience: Briefcase,
  photo_url: User,
};

const LONG_TEXT_KEYS = new Set(["motivation", "experience"]);
// Public modal already shows these in the header / status badge
const HEADER_KEYS = new Set(["photo_url", "full_name", "city", "region"]);
// Public-only: never expose contact PII even if admin includes it in the form
const PII_KEYS = new Set(["email", "phone", "social_media"]);

function getFieldLabel(field: ApplicationFormField, lang: string): string {
  if (lang === "so" && field.label_so) return field.label_so;
  return field.label || field.key;
}

function getOptionLabel(
  field: ApplicationFormField,
  rawValue: any,
  lang: string,
): string {
  if (rawValue === null || rawValue === undefined || rawValue === "") return "—";
  const opts = field.options || [];
  const values = Array.isArray(rawValue) ? rawValue : [rawValue];
  const labels = values.map((v) => {
    const opt = opts.find((o) => o.value === String(v));
    if (!opt) return String(v);
    return lang === "so" && opt.label_so ? opt.label_so : opt.label;
  });
  return labels.join(", ");
}

function formatValue(field: ApplicationFormField, value: any, lang: string): string {
  if (value === null || value === undefined || value === "") return "—";
  if (field.type === "select" || field.type === "radio") {
    return getOptionLabel(field, value, lang);
  }
  if (field.type === "checkbox") {
    if (Array.isArray(value)) return getOptionLabel(field, value, lang);
    return value ? (lang === "so" ? "Haa" : "Yes") : (lang === "so" ? "Maya" : "No");
  }
  if (field.type === "date" && typeof value === "string") {
    try {
      return new Date(value).toLocaleDateString();
    } catch {
      return String(value);
    }
  }
  return String(value);
}

function resolveValue(field: ApplicationFormField, app: AmbassadorLike): any {
  if (field.is_system) return (app as any)?.[field.key];
  return app?.custom_data?.[field.key];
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
  const { data: settings } = useAmbassadorsPageSettings();
  const fields = settings?.application_form?.fields;
  const isSo = language === "so";
  const t = (en: string, so: string) => (isSo ? so || en : en);

  // Fallback: legacy hardcoded layout if settings haven't loaded
  if (!fields || fields.length === 0) {
    return (
      <LegacyLayout ambassador={ambassador} t={t} />
    );
  }

  const ordered = [...fields]
    .filter((f) => f.visible !== false)
    .filter((f) => !HEADER_KEYS.has(f.key))
    .filter((f) => !PII_KEYS.has(f.key))
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

  const compact: ApplicationFormField[] = [];
  const longBlocks: ApplicationFormField[] = [];

  for (const f of ordered) {
    const isLong =
      f.type === "textarea" ||
      LONG_TEXT_KEYS.has(f.key) ||
      (f.type === "checkbox" && (f.options?.length ?? 0) > 0);
    if (isLong) longBlocks.push(f);
    else compact.push(f);
  }

  // Always include the "Joined" tile (derived, not in the form schema)
  const joinYear = new Date(
    ambassador.reviewed_at || ambassador.created_at,
  ).getFullYear();

  // Track keys consumed so leftover unknown custom answers can still appear
  const consumedCustomKeys = new Set(
    fields.filter((f) => !f.is_system).map((f) => f.key),
  );
  const leftoverCustom: Array<[string, any]> = ambassador.custom_data
    ? Object.entries(ambassador.custom_data).filter(
        ([k]) => !consumedCustomKeys.has(k),
      )
    : [];

  const hasAnyCompact = compact.length > 0;

  return (
    <>
      <div className="grid grid-cols-2 gap-2 mb-4">
        {/* Derived tiles always shown */}
        <Tile icon={Calendar} label={t("Joined", "Ku biiray")} value={String(joinYear)} />
        <Tile icon={Award} label={t("Status", "Xaaladda")} value={t("Active", "Firfircoon")} />

        {hasAnyCompact &&
          compact.map((f) => {
            const value = resolveValue(f, ambassador);
            const formatted = formatValue(f, value, language);
            if (!formatted || formatted === "—") return null;
            const Icon =
              (f.is_system && SYSTEM_FIELD_ICONS[f.key]) ||
              (f.type === "checkbox"
                ? CheckSquare
                : f.type === "select" || f.type === "radio"
                  ? ListChecks
                  : f.type === "number"
                    ? Hash
                    : f.type === "email"
                      ? Mail
                      : f.type === "tel"
                        ? Phone
                        : f.type === "date"
                          ? Calendar
                          : CircleDot);
            return (
              <Tile
                key={f.key}
                icon={Icon}
                label={getFieldLabel(f, language)}
                value={formatted}
              />
            );
          })}
      </div>

      {longBlocks.map((f) => {
        const value = resolveValue(f, ambassador);
        const formatted = formatValue(f, value, language);
        if (!formatted || formatted === "—") return null;
        return (
          <div key={f.key} className="mb-4">
            <h3 className="font-semibold mb-1.5 text-sm">
              {getFieldLabel(f, language)}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
              {formatted}
            </p>
          </div>
        );
      })}

      {leftoverCustom.length > 0 && (
        <div className="mb-2">
          <h3 className="font-semibold mb-1.5 text-sm">
            {t("Additional", "Faahfaahin dheeraad ah")}
          </h3>
          <div className="space-y-1.5">
            {leftoverCustom.map(([k, v]) => (
              <div key={k} className="text-sm">
                <span className="text-muted-foreground">{k}: </span>
                <span className="whitespace-pre-line">
                  {v === null || v === "" ? "—" : String(v)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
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
  const joinYear = new Date(
    ambassador.reviewed_at || ambassador.created_at,
  ).getFullYear();
  return (
    <>
      <div className="grid grid-cols-2 gap-2 mb-4">
        <Tile icon={Calendar} label={t("Joined", "Ku biiray")} value={String(joinYear)} />
        <Tile icon={Award} label={t("Status", "Xaaladda")} value={t("Active", "Firfircoon")} />
        {ambassador.occupation && (
          <Tile icon={Briefcase} label={t("Occupation", "Shaqada")} value={ambassador.occupation} />
        )}
        {ambassador.education && (
          <Tile icon={GraduationCap} label={t("Education", "Waxbarasho")} value={ambassador.education} />
        )}
      </div>
      {ambassador.motivation && (
        <div className="mb-4">
          <h3 className="font-semibold mb-1.5 text-sm">{t("About", "Ku saabsan")}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
            {ambassador.motivation}
          </p>
        </div>
      )}
      {ambassador.experience && (
        <div className="mb-4">
          <h3 className="font-semibold mb-1.5 text-sm">{t("Experience", "Khibrad")}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
            {ambassador.experience}
          </p>
        </div>
      )}
    </>
  );
}
