import { Fragment, useMemo } from "react";
import { GalleryGrid, type GalleryImage } from "@/components/shared/GalleryGrid";

interface BodyWithGalleriesProps {
  html: string;
  gallery: GalleryImage[];
  proseClassName: string;
}

const MARKER_RE = /<div\s+[^>]*data-gallery=["']inline["'][^>]*data-ids=["']([^"']*)["'][^>]*>\s*<\/div>/gi;
const MARKER_RE_ALT = /<div\s+[^>]*data-ids=["']([^"']*)["'][^>]*data-gallery=["']inline["'][^>]*>\s*<\/div>/gi;

interface Segment {
  type: "html" | "gallery";
  content?: string;
  ids?: number[];
}

function parseSegments(html: string): Segment[] {
  if (!html) return [];
  // Normalize: find all markers regardless of attr order
  const matches: Array<{ index: number; length: number; ids: number[] }> = [];
  const collect = (re: RegExp) => {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(html)) !== null) {
      matches.push({
        index: m.index,
        length: m[0].length,
        ids: m[1]
          .split(",")
          .map((s) => parseInt(s.trim(), 10))
          .filter((n) => !isNaN(n)),
      });
    }
  };
  collect(MARKER_RE);
  collect(MARKER_RE_ALT);
  // Dedupe & sort
  const seen = new Set<number>();
  const sorted = matches
    .filter((m) => (seen.has(m.index) ? false : (seen.add(m.index), true)))
    .sort((a, b) => a.index - b.index);

  const segs: Segment[] = [];
  let last = 0;
  for (const m of sorted) {
    if (m.index > last) segs.push({ type: "html", content: html.slice(last, m.index) });
    segs.push({ type: "gallery", ids: m.ids });
    last = m.index + m.length;
  }
  if (last < html.length) segs.push({ type: "html", content: html.slice(last) });
  return segs;
}

export function BodyWithGalleries({ html, gallery, proseClassName }: BodyWithGalleriesProps) {
  const segments = useMemo(() => parseSegments(html), [html]);
  const hasMarker = segments.some((s) => s.type === "gallery");

  if (segments.length === 0) return null;

  return (
    <>
      {segments.map((seg, i) => {
        if (seg.type === "html") {
          return (
            <div
              key={i}
              className={proseClassName}
              dangerouslySetInnerHTML={{ __html: seg.content || "" }}
            />
          );
        }
        const imgs = (seg.ids || [])
          .map((idx) => gallery[idx])
          .filter((g): g is GalleryImage => !!g && !!g.src);
        if (imgs.length === 0) return <Fragment key={i} />;
        return <GalleryGrid key={i} images={imgs} />;
      })}
      {/* Fallback: no inline markers but gallery exists → render at end */}
      {!hasMarker && gallery.length > 0 && <GalleryGrid images={gallery} />}
    </>
  );
}
