import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteShell } from "@/components/site/site-shell";
import { LandingPage, type LandingView } from "@/components/site/landing-page";
import { LANDING_PAGES, getLandingPage, type LandingPage as Content } from "@/lib/landing-pages";
import { getPublicPlans } from "@/lib/plans";
import { landingOgAlt } from "@/lib/og";
import { ogImagePath, pageMetadata } from "@/lib/seo";
import { SITE } from "@/site.config";

/* The study-tool and comparison pages: /pdf-to-quiz, /socrate-vs-knowt, …
   Only the slugs in lib/landing-pages.ts exist; anything else is a 404. */

type Params = Promise<{ tool: string }>;

export const dynamicParams = false;
// The free allowance and prices on these pages read the plans.
export const revalidate = 3600;

export function generateStaticParams() {
  return LANDING_PAGES.map((page) => ({ tool: page.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const page = getLandingPage((await params).tool);
  if (!page) return {};
  return pageMetadata({
    title: { absolute: page.title },
    description: page.description,
    path: `/${page.slug}`,
    index: page.index,
    image: { url: ogImagePath(`/${page.slug}`), alt: landingOgAlt(page) },
  });
}

function toView(page: Content): LandingView {
  const crumb =
    page.kind === "comparison"
      ? { name: "Comparisons", path: "/features" }
      : { name: "Study tools", path: "/features" };
  return {
    path: `/${page.slug}`,
    campaign: page.slug,
    trail: [crumb, { name: page.label, path: `/${page.slug}` }],
    title: page.title,
    description: page.description,
    h1: page.h1,
    answer: page.answer,
    intro: page.intro,
    steps: page.steps,
    canDo: page.canDo,
    sections: page.sections,
    comparison: page.comparison,
    goodToKnow: page.goodToKnow,
    faqs: page.faqs,
    related: [
      ...page.related.flatMap((slug) => {
        const related = getLandingPage(slug);
        return related ? [{ label: related.label, href: `/${related.slug}` }] : [];
      }),
      { label: "All Socrate features", href: "/features" },
      { label: "Plans and pricing", href: "/pricing" },
    ],
    lastReviewed: SITE.lastReviewed,
  };
}

export default async function ToolPage({ params }: { params: Params }) {
  const page = getLandingPage((await params).tool);
  if (!page) notFound();
  const { plans } = await getPublicPlans();

  return (
    <SiteShell>
      <LandingPage view={toView(page)} plans={plans} />
    </SiteShell>
  );
}
