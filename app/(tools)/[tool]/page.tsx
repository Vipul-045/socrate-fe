import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteShell } from "@/components/site/site-shell";
import { LandingPage, type LandingView } from "@/components/site/landing-page";
import { SeoPageView } from "@/components/site/seo-page-view";
import { LANDING_PAGES, getLandingPage, type LandingPage as Content } from "@/lib/landing-pages";
import { getPublicPlans } from "@/lib/plans";
import { pageMetadata } from "@/lib/seo";
import {
  getSeoPage,
  isPublished,
  publishedSeoPages,
  relatedLinks,
  seoPagePath,
  seoPages,
  validateSeoPages,
} from "@/lib/seo-pages";
import { SITE } from "@/site.config";

/* The study-tool and comparison pages: /pdf-to-quiz, /socrate-vs-knowt, …
   from lib/landing-pages.ts, and the comparison pages from content/pages
   (/socrate-vs-studyfetch). Any other slug is a 404. */

type Params = Promise<{ tool: string }>;

export const dynamicParams = false;
// The free allowance and prices on the lib/landing-pages.ts pages read the plans.
export const revalidate = 3600;

export function generateStaticParams() {
  validateSeoPages();
  return [
    ...LANDING_PAGES.map((page) => ({ tool: page.slug })),
    ...seoPages("comparison").map((page) => ({ tool: page.slug })),
  ];
}

const imageFor = (slug: string, title: string) => ({
  url: `/${slug}/og-image`,
  alt: `${title} — Socrate (socrate.in)`,
});

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const slug = (await params).tool;
  const seo = getSeoPage("comparison", slug);
  if (seo) {
    return pageMetadata({
      title: seo.title,
      description: seo.description,
      path: seoPagePath(seo),
      index: isPublished(seo),
      image: imageFor(seo.slug, seo.h1),
    });
  }
  const page = getLandingPage(slug);
  if (!page) return {};
  return pageMetadata({
    title: page.title,
    description: page.description,
    path: `/${page.slug}`,
    index: page.index,
    image: imageFor(page.slug, page.h1),
  });
}

/** Published exam pages, for sections that point to the exam guides. Drafts never appear. */
function examLinks() {
  return publishedSeoPages("exam").map((page) => ({ label: page.h1, href: seoPagePath(page) }));
}

function toView(page: Content): LandingView {
  const section =
    page.kind === "comparison"
      ? { eyebrow: "Comparison", crumb: { name: "Comparisons", path: "/features" } }
      : { eyebrow: "Study tools", crumb: { name: "Study tools", path: "/features" } };
  // Content-model comparisons that list this page as related link back, once published.
  const backlinks = publishedSeoPages("comparison")
    .filter((other) => other.related.includes(page.slug))
    .map((other) => ({ label: other.label, href: seoPagePath(other) }));
  return {
    path: `/${page.slug}`,
    campaign: page.slug,
    eyebrow: section.eyebrow,
    trail: [section.crumb, { name: page.label, path: `/${page.slug}` }],
    title: page.title,
    description: page.description,
    h1: page.h1,
    answer: page.answer,
    intro: page.intro,
    steps: page.steps,
    canDo: page.canDo,
    sections: page.sections?.map((s) => (s.examLinks ? { ...s, links: [...examLinks(), ...(s.links ?? [])] } : s)),
    comparison: page.comparison,
    goodToKnow: page.goodToKnow,
    faqs: page.faqs,
    related: [
      ...page.related.flatMap((slug) => {
        const related = getLandingPage(slug);
        return related ? [{ label: related.label, href: `/${related.slug}` }] : [];
      }),
      ...backlinks,
      { label: "All Socrate features", href: "/features" },
      { label: "Plans and pricing", href: "/pricing" },
    ],
    lastReviewed: SITE.lastReviewed,
  };
}

export default async function ToolPage({ params }: { params: Params }) {
  const slug = (await params).tool;

  const seo = getSeoPage("comparison", slug);
  if (seo) {
    const path = seoPagePath(seo);
    return (
      <SiteShell>
        <SeoPageView
          page={seo}
          eyebrow="Comparison"
          trail={[
            { name: "Comparisons", path: "/features" },
            { name: seo.label, path },
          ]}
          related={[
            ...relatedLinks(seo),
            { label: "All Socrate features", href: "/features" },
            { label: "Plans and pricing", href: "/pricing" },
          ]}
          examLinks={examLinks()}
        />
      </SiteShell>
    );
  }

  const page = getLandingPage(slug);
  if (!page) notFound();
  const { plans } = await getPublicPlans();

  return (
    <SiteShell>
      <LandingPage view={toView(page)} plans={plans} />
    </SiteShell>
  );
}
