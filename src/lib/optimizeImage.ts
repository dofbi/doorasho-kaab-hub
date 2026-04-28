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
