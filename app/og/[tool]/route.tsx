import { LANDING_PAGES, getLandingPage } from "@/lib/landing-pages";
import { ogCard } from "@/lib/og";

/* /og/<slug>: the share card for each study-tool and comparison page,
   pre-rendered at build time. Any other slug is a 404. */

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return LANDING_PAGES.map((page) => ({ tool: page.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ tool: string }> }) {
  const page = getLandingPage((await params).tool);
  if (!page) return new Response("Not found", { status: 404 });

  return ogCard({
    eyebrow: page.kind === "comparison" ? "Comparison" : "Study tools",
    title: page.h1,
    footer: "Upload · Understand · Practise · Revise",
  });
}
