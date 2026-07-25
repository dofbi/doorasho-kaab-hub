import type { LightboxImage } from "@/components/shared/ImageLightbox";

export interface ExtractedBody {
  cleanedHtml: string;
  images: LightboxImage[];
}

/**
 * Parse sanitized HTML, extract all <img> elements into a gallery list,
 * and remove them (plus any empty wrapping <p>/<figure>) from the body.
 * SSR-safe: returns the original html unchanged if DOMParser is unavailable.
 */
export function extractBodyImages(html: string): ExtractedBody {
  if (!html || typeof window === "undefined" || typeof DOMParser === "undefined") {
    return { cleanedHtml: html || "", images: [] };
  }

  const doc = new DOMParser().parseFromString(`<div id="__root">${html}</div>`, "text/html");
  const root = doc.getElementById("__root");
  if (!root) return { cleanedHtml: html, images: [] };

  const images: LightboxImage[] = [];
  const imgs = Array.from(root.querySelectorAll("img"));

  imgs.forEach((img) => {
    const src = img.getAttribute("src");
    if (!src) return;
    const alt = img.getAttribute("alt") || "";
    const figure = img.closest("figure");
    const caption = figure?.querySelector("figcaption")?.textContent?.trim() || undefined;
    images.push({ src, alt, caption });

    const removeTarget: Element = figure ?? img;
    const parent = removeTarget.parentElement;
    removeTarget.remove();
    // Remove now-empty wrapping <p>
    if (parent && parent.tagName === "P" && !parent.textContent?.trim() && parent.children.length === 0) {
      parent.remove();
    }
  });

  return { cleanedHtml: root.innerHTML, images };
}
