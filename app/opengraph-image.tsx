import { OG_IMAGE } from "@/lib/seo";
import { OG_SIZE, renderOgImage } from "@/lib/og-image";

/**
 * Site-wide social share image, inherited by every route without its own.
 * Generated once at build time; the design lives in lib/og-image.tsx. To use
 * a designed image instead, delete this file and drop an
 * `opengraph-image.png` (1200×630) into app/.
 */

export const alt = OG_IMAGE.alt;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgImage();
}
