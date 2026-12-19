import { OG_SIZE, renderOgImage } from "@/lib/og-image";
import { getSeoPage, seoPages } from "@/lib/seo-pages";

/* The share image for /exams/<slug>: the site card with the page's title. */

export const contentType = "image/png";

export function generateStaticParams() {
  return seoPages("exam").map((page) => ({ slug: page.slug }));
}

export async function generateImageMetadata({ params }: { params: { slug: string } | Promise<{ slug: string }> }) {
  const page = getSeoPage("exam", (await params).slug);
  return [{ id: "card", size: OG_SIZE, contentType, alt: page ? `${page.h1} — Socrate (socrate.in) exam guide` : "Socrate (socrate.in)" }];
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const page = getSeoPage("exam", (await params).slug);
  return renderOgImage({ eyebrow: "Exam guide", title: page?.h1 ?? "Exam guides" });
}
