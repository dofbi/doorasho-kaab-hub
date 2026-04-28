// Shared turnout helpers for polling station UI (map markers, dashboard chips, etc.)

export function calcTurnout(
  registered: number | null | undefined,
  voted: number | null | undefined
): number | null {
  const r = registered ?? 0;
  const v = voted ?? 0;
  if (r <= 0 || v <= 0) return null;
  return Math.round((v / r) * 100);
}

// Returns a hex color (used inside Leaflet divIcon HTML where Tailwind classes don't apply).
// Falls back to the legacy capacity color when there is no turnout data yet.
export function turnoutMarkerColor(
  registered: number | null | undefined,
  voted: number | null | undefined,
  capacity: string | null | undefined
): string {
  const turnout = calcTurnout(registered, voted);
  if (turnout === null) {
    if (capacity === "Low") return "#22c55e";
    if (capacity === "Medium") return "#eab308";
    return "#ef4444";
  }
  if (turnout < 40) return "#ef4444"; // red
  if (turnout <= 70) return "#eab308"; // yellow
  return "#22c55e"; // green
}

// Tailwind text color class for turnout chips/labels.
export function turnoutTextClass(turnout: number | null): string {
  if (turnout === null) return "text-muted-foreground";
  if (turnout < 40) return "text-red-600";
  if (turnout <= 70) return "text-yellow-600";
  return "text-green-600";
}

// Tailwind bg/text combo for badge-style chips.
export function turnoutChipClass(turnout: number | null): string {
  if (turnout === null) return "bg-muted text-muted-foreground";
  if (turnout < 40) return "bg-red-500/10 text-red-600";
  if (turnout <= 70) return "bg-yellow-500/10 text-yellow-600";
  return "bg-green-500/10 text-green-600";
}
