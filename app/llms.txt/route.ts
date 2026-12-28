import { PRIVACY_CLAIM } from "@/lib/content";
import { allowanceSentence, freePlan, getPublicPlans, paidPlans, priceForPeriod } from "@/lib/plans";
import { siteRoutes, type RouteEntry } from "@/lib/routes";
import { absoluteUrl } from "@/lib/seo";
import { PAGE_CITATIONS, UPLOADS, UPLOADS_IN_PROGRESS } from "@/lib/uploads";
import { SITE } from "@/site.config";

/**
 * /llms.txt (https://llmstxt.org): a plain-text map of the site for AI
 * systems. Built from site.config.ts, the live plans and the route
 * registry, the same sources as the pages, so it can't drift.
 */
export const revalidate = 3600;

const link = (route: RouteEntry) => `- [${route.name}](${absoluteUrl(route.path)}): ${route.summary}`;

export async function GET() {
  const { plans } = await getPublicPlans();
  const free = freePlan(plans);
  const routes = siteRoutes().filter((route) => route.index);
  const group = (name: RouteEntry["group"]) => routes.filter((route) => route.group === name).map(link);

  const body = [
    `# ${SITE.displayName}`,
    "",
    `> ${SITE.brandLine}`,
    "",
    "Not related to the philosopher Socrates or to other products named Socrate.",
    "",
    "Key facts:",
    "- Socrate is a study platform: upload, understand, practise and revise in one place. AI-powered, page-cited answers are one capability within it.",
    "- Answers come from the uploaded document, and answers from a PDF cite the page and section they were drawn from; if the document doesn't contain an answer, Socrate says so.",
    `- Supported uploads: ${UPLOADS}. ${UPLOADS_IN_PROGRESS}. ${PAGE_CITATIONS}.`,
    "- Practise with quizzes (multiple choice, multiple select, true or false, fill in the blank, free response), flashcards and timed practice exams; revise from notes that export as formatted PDFs.",
    "- Works in the browser on desktop, tablet and phone.",
    `- ${PRIVACY_CLAIM}`,
    ...(free ? [`- Free plan: ${allowanceSentence(free)}, no card required.`] : []),
    ...paidPlans(plans).map((plan) => `- ${plan.name} plan: ${priceForPeriod(plan)}.`),
    "- Prices are in INR and include taxes. Payments go through Razorpay. Plans don't renew automatically: each payment covers one period.",
    ...(SITE.showDisambiguation ? [`- ${SITE.disambiguation}`] : []),
    "",
    "## Pages",
    "",
    ...group("main"),
    "",
    "## Study tools",
    "",
    ...group("study-tools"),
    "",
    "## Comparisons",
    "",
    ...group("comparisons"),
    ...(group("exams").length > 0 ? ["", "## Exams", "", ...group("exams")] : []),
    "",
    "## Blog",
    "",
    ...group("blog"),
    "",
    "## Optional",
    "",
    ...group("legal"),
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
