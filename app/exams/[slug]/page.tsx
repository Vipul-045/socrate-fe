import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteShell } from "@/components/site/site-shell";
import { SeoPageView } from "@/components/site/seo-page-view";
import { pageMetadata } from "@/lib/seo";
import { getSeoPage, isPublished, relatedLinks, seoPagePath, seoPages, validateSeoPages } from "@/lib/seo-pages";

/* /exams/<slug>: revising for one exam from your own PDFs. Only the exam
   pages in content/pages exist; any other slug is a real 404. Drafts render
   (for review) but are noindex and linked from nowhere. */

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  // A broken content entry (duplicate title, TODO left in a published page, …) fails the build here.
  validateSeoPages();
  return seoPages("exam").map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const page = getSeoPage("exam", (await params).slug);
  if (!page) return {};
  const path = seoPagePath(page);
  return pageMetadata({
    title: page.title,
    description: page.description,
    path,
    index: isPublished(page),
    image: { url: `${path}/opengraph-image/card`, alt: `${page.h1} — Socrate (socrate.in) exam guide` },
  });
}

export default async function ExamPage({ params }: { params: Params }) {
  const page = getSeoPage("exam", (await params).slug);
  if (!page) notFound();
  const path = seoPagePath(page);

  return (
    <SiteShell>
      <SeoPageView
        page={page}
        eyebrow="Exams"
        trail={[
          { name: "Exams", path: "/exams" },
          { name: page.label, path },
        ]}
        related={[
          { label: "All exam guides", href: "/exams" },
          ...relatedLinks(page),
          ...(page.tool ? [page.tool] : []),
          { label: "Plans and pricing", href: "/pricing" },
        ]}
      />
    </SiteShell>
  );
}
