import { renderOgImage } from "@/lib/og-image";
import { LANDING_PAGES, getLandingPage } from "@/lib/landing-pages";
import { getSeoPage, seoPages } from "@/lib/seo-pages";

/* /<slug>/og-image: the share image for each study-tool and comparison page —
   the site card with the page's title. A route handler rather than an
   opengraph-image file, because inside the (tools) route group Next gives
   that file a hashed URL, and pageMetadata needs a stable one. */

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [...LANDING_PAGES.map((page) => ({ tool: page.slug })), ...seoPages("comparison").map((page) => ({ tool: page.slug }))];
}

export async function GET(_request: Request, { params }: { params: Promise<{ tool: string }> }) {
  const slug = (await params).tool;
  const seo = getSeoPage("comparison", slug);
  const page = getLandingPage(slug);
  const card = seo
    ? { eyebrow: "Comparison", title: seo.h1 }
    : page
      ? { eyebrow: page.kind === "comparison" ? "Comparison" : "Study tools", title: page.h1 }
      : null;
  if (!card) return new Response("Not found", { status: 404 });
  return renderOgImage(card);
}
