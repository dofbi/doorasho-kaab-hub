/**
 * Optimize a Supabase Storage image URL by routing it through the
 * image transformation endpoint with width + quality + WebP format.
 *
 * Non-Supabase URLs (or URLs already pointing at the render endpoint
 * with explicit params) are returned unchanged.
 *
 * Used to reduce wasted image bytes (LCP / image-delivery audit):
 * - serves WebP instead of original PNG/JPG
 * - resizes to displayed width
 * - applies quality=75 by default
 */
export function optimizeSupabaseImage(
  url: string | null | undefined,
  width = 800,
  quality = 75
): string | undefined {
  if (!url) return url ?? undefined;
  try {
    // Only transform Supabase Storage public object URLs.
    if (!url.includes("/storage/v1/object/public/")) return url;
    const transformed = url.replace(
      "/storage/v1/object/public/",
      "/storage/v1/render/image/public/"
    );
    const sep = transformed.includes("?") ? "&" : "?";
    return `${transformed}${sep}width=${width}&quality=${quality}&format=webp`;
  } catch {
    return url;
  }
}

/**
 * Append a cache-busting version query parameter to an image URL so that
 * users immediately see updates after a featured image is changed.
 *
 * The version is typically derived from the record's `updated_at` timestamp.
 * If no version is supplied, the URL is returned unchanged.
 *
 * Safe to call on any URL (Supabase storage, /images/* local paths, external).
 */
export function withCacheBust(
  url: string | null | undefined,
  version: string | number | null | undefined
): string | undefined {
  if (!url) return url ?? undefined;
  if (version === null || version === undefined || version === "") return url;
  try {
    // Encode the version compactly: timestamps -> epoch ms, otherwise raw.
    let v: string;
    if (typeof version === "string") {
      const t = Date.parse(version);
      v = Number.isNaN(t) ? encodeURIComponent(version) : String(t);
    } else {
      v = String(version);
    }
    const sep = url.includes("?") ? "&" : "?";
    return `${url}${sep}v=${v}`;
  } catch {
    return url;
  }
}
