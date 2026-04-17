/**
 * Apply an opacity (0-100) to a CSS color string.
 * Supports #rgb, #rrggbb, rgb()/rgba(), and hsl()/hsla() — including
 * `hsl(var(--token))` and `hsl(var(--token) / 0.7)` forms.
 * If opacity >= 100, returns the original color unchanged.
 */
export function applyColorOpacity(color: string, opacity: number): string {
  if (opacity >= 100) return color;
  const a = Math.max(0, Math.min(100, opacity)) / 100;

  const trimmed = color.trim();

  // Hex (#rgb or #rrggbb)
  if (trimmed.startsWith("#")) {
    let hex = trimmed.slice(1);
    if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
    if (hex.length === 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${a})`;
    }
    return color;
  }

  // hsl(...) / hsla(...) — including hsl(var(--token)) or hsl(var(--token) / X)
  const hslMatch = trimmed.match(/^hsla?\(([^)]+)\)$/i);
  if (hslMatch) {
    // Strip any existing alpha (after a `/`) and re-apply
    const inner = hslMatch[1].split("/")[0].trim();
    return `hsl(${inner} / ${a})`;
  }

  // rgb(...) / rgba(...)
  const rgbMatch = trimmed.match(/^rgba?\(([^)]+)\)$/i);
  if (rgbMatch) {
    const parts = rgbMatch[1].split(",").map((p) => p.trim()).slice(0, 3);
    return `rgba(${parts.join(", ")}, ${a})`;
  }

  return color;
}
