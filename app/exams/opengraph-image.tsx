import { OG_SIZE, renderOgImage } from "@/lib/og-image";
import { getExamHub } from "@/lib/seo-pages";

export const alt = `${getExamHub().h1} — Socrate (socrate.in) exam guides`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage({ eyebrow: "Exam guides", title: getExamHub().h1 });
}
