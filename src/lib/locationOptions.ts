/**
 * Location options (Federal States and Regions) used across the admin
 * and public-facing forms.
 *
 * Defaults live here as a fallback. Admins can override the live values
 * via the Site Settings → Locations tab; those edits are stored as JSON
 * in the `site_settings` table under the `locations` key.
 */
import { useMemo } from "react";
import { useLocationsSettings, type FederalStateOption, type RegionOption } from "@/hooks/useSiteSettings";
import { SOMALI_REGION_CONFIG } from "@/lib/incidentBadges";

// --- Default Federal States, derived from the existing badge config so we
// keep the same colors and keys.
export const DEFAULT_FEDERAL_STATES: FederalStateOption[] = Object.entries(SOMALI_REGION_CONFIG).map(
  ([key, cfg], index) => ({
    key,
    label_en: cfg.label,
    label_so: cfg.label_so ?? cfg.label,
    color: cfg.color,
    sort_order: index,
  }),
);

// --- Default Regions (Somali administrative divisions / gobollada).
export const DEFAULT_REGIONS: RegionOption[] = [
  { value: "Awdal", label_en: "Awdal", label_so: "Awdal", sort_order: 0 },
  { value: "Bakool", label_en: "Bakool", label_so: "Bakool", sort_order: 1 },
  { value: "Banaadir", label_en: "Banadir", label_so: "Banaadir", sort_order: 2 },
  { value: "Bari", label_en: "Bari", label_so: "Bari", sort_order: 3 },
  { value: "Bay", label_en: "Bay", label_so: "Bay", sort_order: 4 },
  { value: "Galguduud", label_en: "Galguduud", label_so: "Galguduud", sort_order: 5 },
  { value: "Gedo", label_en: "Gedo", label_so: "Gedo", sort_order: 6 },
  { value: "Hiiraan", label_en: "Hiran", label_so: "Hiiraan", sort_order: 7 },
  { value: "Jubbada Dhexe", label_en: "Middle Juba", label_so: "Jubbada Dhexe", sort_order: 8 },
  { value: "Jubbada Hoose", label_en: "Lower Juba", label_so: "Jubbada Hoose", sort_order: 9 },
  { value: "Mudug", label_en: "Mudug", label_so: "Mudug", sort_order: 10 },
  { value: "Nugaal", label_en: "Nugaal", label_so: "Nugaal", sort_order: 11 },
  { value: "Sanaag", label_en: "Sanaag", label_so: "Sanaag", sort_order: 12 },
  { value: "Shabeellaha Dhexe", label_en: "Middle Shabelle", label_so: "Shabeellaha Dhexe", sort_order: 13 },
  { value: "Shabeellaha Hoose", label_en: "Lower Shabelle", label_so: "Shabeellaha Hoose", sort_order: 14 },
  { value: "Sool", label_en: "Sool", label_so: "Sool", sort_order: 15 },
  { value: "Togdheer", label_en: "Togdheer", label_so: "Togdheer", sort_order: 16 },
  { value: "Woqooyi Galbeed", label_en: "Northwest", label_so: "Woqooyi Galbeed", sort_order: 17 },
  { value: "Saaxil", label_en: "Sahil", label_so: "Saaxil", sort_order: 18 },
  { value: "Selal", label_en: "Selal", label_so: "Selal", sort_order: 19 },
  { value: "Haylaan", label_en: "Haylaan", label_so: "Haylaan", sort_order: 20 },
  { value: "Karkaar", label_en: "Karkaar", label_so: "Karkaar", sort_order: 21 },
  { value: "Raascaseyr", label_en: "Ras Aseyr", label_so: "Raascaseyr", sort_order: 22 },
  { value: "Cayn", label_en: "Ayn", label_so: "Cayn", sort_order: 23 },
  { value: "Maroodijeex", label_en: "Marodi Jeh", label_so: "Maroodijeex", sort_order: 24 },
];

const sortByOrder = <T extends { sort_order: number }>(arr: T[]) =>
  [...arr].sort((a, b) => a.sort_order - b.sort_order);

/**
 * Returns the live federal-state and region option lists.
 * Falls back to hardcoded defaults when nothing has been saved yet.
 */
export function useLocationOptions() {
  const { data, isLoading } = useLocationsSettings();

  return useMemo(() => {
    const federalStates =
      data?.federal_states && data.federal_states.length > 0
        ? sortByOrder(data.federal_states)
        : DEFAULT_FEDERAL_STATES;
    const regions =
      data?.regions && data.regions.length > 0 ? sortByOrder(data.regions) : DEFAULT_REGIONS;
    return { federalStates, regions, isLoading };
  }, [data, isLoading]);
}

/**
 * Get the bilingual label for a federal-state key from a list.
 */
export function getFederalStateLabel(
  list: FederalStateOption[],
  key: string,
  language: "en" | "so",
): string {
  const cfg = list.find((s) => s.key === key);
  if (!cfg) return key;
  return language === "so" ? cfg.label_so || cfg.label_en : cfg.label_en;
}

export function getFederalStateColor(list: FederalStateOption[], key: string): string {
  return list.find((s) => s.key === key)?.color ?? "bg-muted text-foreground";
}

/**
 * Get the bilingual label for a region value from a list, with case-insensitive matching.
 */
export function getRegionOptionLabel(
  list: RegionOption[],
  value: string,
  language: "en" | "so",
): string {
  const trimmed = value?.trim() ?? "";
  const cfg = list.find((r) => r.value.toLowerCase() === trimmed.toLowerCase());
  if (!cfg) return value;
  return language === "so" ? cfg.label_so || cfg.label_en : cfg.label_en;
}
