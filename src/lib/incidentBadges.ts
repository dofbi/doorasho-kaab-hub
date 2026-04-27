import type { Database } from "@/integrations/supabase/types";

export type IncidentStatus = Database["public"]["Enums"]["incident_status"];
export type IncidentType = Database["public"]["Enums"]["incident_type"];

export interface BadgeConfig {
  label: string;
  label_so?: string;
  color: string;
}

export const INCIDENT_STATUS_CONFIG: Record<IncidentStatus, BadgeConfig> = {
  submitted: { label: "Submitted", color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200" },
  verified: { label: "Verified", color: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300" },
  assigned: { label: "Assigned", color: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300" },
  investigating: { label: "Investigating", color: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300" },
  resolved: { label: "Resolved", color: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300" },
  closed: { label: "Closed", color: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300" },
};

export const INCIDENT_PRIORITY_CONFIG: Record<string, BadgeConfig> = {
  low: { label: "Low", color: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200" },
  medium: { label: "Medium", color: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300" },
  high: { label: "High", color: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300" },
  critical: { label: "Critical", color: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300" },
};

export const SOMALI_REGION_CONFIG: Record<string, BadgeConfig> = {
  banadir: { label: "Banadir", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" },
  puntland: { label: "Puntland", color: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300" },
  jubaland: { label: "Jubaland", color: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300" },
  south_west: { label: "South West", color: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300" },
  galmudug: { label: "Galmudug", color: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300" },
  hirshabelle: { label: "Hirshabelle", color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300" },
  somaliland: { label: "Somaliland", color: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300" },
  northeast: { label: "Northeast", label_so: "Woqooyi Bari", color: "bg-lime-100 text-lime-700 dark:bg-lime-950 dark:text-lime-300" },
};

export const INCIDENT_TYPE_LABELS: Record<IncidentType, string> = {
  voter_intimidation: "Voter Intimidation",
  ballot_tampering: "Ballot Tampering",
  polling_station_issues: "Polling Station Issues",
  registration_problems: "Registration Problems",
  campaign_violations: "Campaign Violations",
  accessibility_issues: "Accessibility Issues",
  other: "Other",
};
